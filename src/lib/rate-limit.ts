import { rateLimitMessage } from "@/lib/rate-limit-copy";

export class RateLimitError extends Error {
  retryAfter: number;

  constructor(retryAfter: number) {
    super(rateLimitMessage(retryAfter));
    this.name = "RateLimitError";
    this.retryAfter = retryAfter;
  }
}

type Bucket = {
  count: number;
  resetAt: number;
};

type RateLimitCheck = {
  key: string;
  limit: number;
  windowMs: number;
};

const MAX_BUCKETS = 10_000;
const MAX_RATE_LIMIT_KEY = 512;
const SHARED_STORE_TIMEOUT_MS = 1_000;
const SHARED_STORE_COOLDOWN_MS = 15_000;
const RATE_LIMIT_CONTROL_CHARS = /[\u0000-\u001F\u007F]/;

export function safeRateLimitKey(key: string) {
  if (typeof key !== "string" || !key || key.length > MAX_RATE_LIMIT_KEY) {
    return "invalid";
  }
  if (RATE_LIMIT_CONTROL_CHARS.test(key)) {
    return "invalid";
  }
  return key;
}

const globalForRateLimit = globalThis as typeof globalThis & {
  jobfitRateLimit?: Map<string, Bucket>;
  jobfitRateLimitUnavailableUntil?: number;
};

function sharedStoreUnavailable() {
  return Date.now() < (globalForRateLimit.jobfitRateLimitUnavailableUntil ?? 0);
}

function markSharedStoreUnavailable() {
  globalForRateLimit.jobfitRateLimitUnavailableUntil = Date.now() + SHARED_STORE_COOLDOWN_MS;
}

function sharedStoreEnabled() {
  if (process.env.RATE_LIMIT_STORE === "memory") return false;
  if (process.env.VITEST || process.env.NODE_TEST_CONTEXT) return false;
  if (sharedStoreUnavailable()) return false;
  return true;
}

async function withTimeout<T>(promise: Promise<T>, ms: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error("Shared rate limit timed out")), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function buckets() {
  if (!globalForRateLimit.jobfitRateLimit) {
    globalForRateLimit.jobfitRateLimit = new Map();
  }
  return globalForRateLimit.jobfitRateLimit;
}

function prune(now: number) {
  const store = buckets();
  if (store.size < 2_000) return;

  for (const [key, bucket] of store) {
    if (bucket.resetAt <= now) store.delete(key);
  }

  if (store.size <= MAX_BUCKETS) return;

  const overflow = store.size - MAX_BUCKETS;
  let removed = 0;
  for (const key of store.keys()) {
    store.delete(key);
    removed += 1;
    if (removed >= overflow) break;
  }
}

export function consumeRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now(),
) {
  const safeKey = safeRateLimitKey(key);
  prune(now);
  const store = buckets();
  const current = store.get(safeKey);
  if (!current || current.resetAt <= now) {
    store.set(safeKey, { count: 1, resetAt: now + windowMs });
    return { ok: true as const, remaining: limit - 1, retryAfter: 0 };
  }
  if (current.count >= limit) {
    return {
      ok: false as const,
      remaining: 0,
      retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }
  current.count += 1;
  return { ok: true as const, remaining: limit - current.count, retryAfter: 0 };
}

export function consumeRateLimits(checks: RateLimitCheck[], now = Date.now()) {
  let retryAfter = 0;
  for (const check of checks) {
    const result = consumeRateLimit(check.key, check.limit, check.windowMs, now);
    if (!result.ok) retryAfter = Math.max(retryAfter, result.retryAfter);
  }
  if (retryAfter > 0) {
    return { ok: false as const, remaining: 0, retryAfter };
  }
  return { ok: true as const, remaining: 0, retryAfter: 0 };
}

async function consumeSharedRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now(),
) {
  const safeKey = safeRateLimitKey(key);
  const { isDatabaseConfigured } = await import("@/server/db");
  if (!sharedStoreEnabled() || !isDatabaseConfigured()) {
    return consumeRateLimit(safeKey, limit, windowMs, now);
  }

  try {
    const { sql } = await import("drizzle-orm");
    const { getDb } = await import("@/server/db");
    const resetAt = new Date(now + windowMs).toISOString();
    const nowAt = new Date(now).toISOString();
    const rows = await withTimeout(
      getDb().execute(sql`
      insert into rate_limits (key, count, reset_at)
      values (${safeKey}, 1, ${resetAt})
      on conflict (key) do update set
        count = case
          when rate_limits.reset_at <= ${nowAt} then 1
          else rate_limits.count + 1
        end,
        reset_at = case
          when rate_limits.reset_at <= ${nowAt} then ${resetAt}
          else rate_limits.reset_at
        end
      returning count, reset_at
    `),
      SHARED_STORE_TIMEOUT_MS,
    );
    const row = (Array.isArray(rows) ? rows[0] : (rows as { rows?: Array<{ count: number; reset_at: Date | string }> }).rows?.[0]) as
      | { count: number; reset_at: Date | string }
      | undefined;
    if (!row) return consumeRateLimit(safeKey, limit, windowMs, now);
    const resetMs = new Date(row.reset_at).getTime();
    if (row.count > limit) {
      return {
        ok: false as const,
        remaining: 0,
        retryAfter: Math.max(1, Math.ceil((resetMs - now) / 1000)),
      };
    }
    return { ok: true as const, remaining: Math.max(0, limit - row.count), retryAfter: 0 };
  } catch (error) {
    markSharedStoreUnavailable();
    console.error("Shared rate limit fell back to process memory", error);
    return consumeRateLimit(safeKey, limit, windowMs, now);
  }
}

async function consumeSharedRateLimits(checks: RateLimitCheck[], now = Date.now()) {
  const results = await Promise.all(
    checks.map((check) => consumeSharedRateLimit(check.key, check.limit, check.windowMs, now)),
  );
  const retryAfter = results.reduce(
    (max, result) => (result.ok ? max : Math.max(max, result.retryAfter)),
    0,
  );
  if (retryAfter > 0) {
    return { ok: false as const, remaining: 0, retryAfter };
  }
  return { ok: true as const, remaining: 0, retryAfter: 0 };
}

export async function assertRateLimit(key: string, limit: number, windowMs: number) {
  const result = await consumeSharedRateLimit(key, limit, windowMs);
  if (!result.ok) throw new RateLimitError(result.retryAfter);
  return result;
}

export async function assertRateLimits(checks: RateLimitCheck[]) {
  const result = await consumeSharedRateLimits(checks);
  if (!result.ok) throw new RateLimitError(result.retryAfter);
  return result;
}

export function resetRateLimitStore() {
  buckets().clear();
  globalForRateLimit.jobfitRateLimitUnavailableUntil = 0;
}

export const RATE_LIMITS = {
  global: { limit: 900, windowMs: 60 * 1000 },
  burst: { limit: 180, windowMs: 10 * 1000 },
  write: { limit: 80, windowMs: 60 * 1000 },
  api: { limit: 60, windowMs: 10 * 60 * 1000 },
  authPage: { limit: 60, windowMs: 15 * 60 * 1000 },
  match: { limit: 8, windowMs: 10 * 60 * 1000 },
  linkedinImport: { limit: 10, windowMs: 10 * 60 * 1000 },
  jobImport: { limit: 10, windowMs: 10 * 60 * 1000 },
  resume: { limit: 10, windowMs: 10 * 60 * 1000 },
  file: { limit: 30, windowMs: 10 * 60 * 1000 },
  auth: { limit: 8, windowMs: 15 * 60 * 1000 },
  authIp: { limit: 20, windowMs: 15 * 60 * 1000 },
  email: { limit: 5, windowMs: 15 * 60 * 1000 },
  emailIp: { limit: 10, windowMs: 15 * 60 * 1000 },
  account: { limit: 10, windowMs: 15 * 60 * 1000 },
  callback: { limit: 20, windowMs: 15 * 60 * 1000 },
} as const;

const AUTH_PATHS = new Set([
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
]);

export function apiRateLimitChecks(ip: string, userId?: string): RateLimitCheck[] {
  const checks: RateLimitCheck[] = [
    {
      key: `api:${ip}`,
      limit: RATE_LIMITS.api.limit,
      windowMs: RATE_LIMITS.api.windowMs,
    },
  ];
  if (userId) {
    checks.push({
      key: `file:${userId}`,
      limit: RATE_LIMITS.file.limit,
      windowMs: RATE_LIMITS.file.windowMs,
    });
  }
  return checks;
}

export function isRouterPrefetch(headers: Headers) {
  return (
    headers.get("next-router-prefetch") === "1" ||
    headers.has("next-router-segment-prefetch")
  );
}

export async function limitIncomingRequest(input: {
  ip: string;
  path: string;
  method: string;
  prefetch?: boolean;
}) {
  if (input.path === "/429") {
    return { ok: true as const, remaining: 0, retryAfter: 0 };
  }

  const checks: RateLimitCheck[] = [];
  const countBurst =
    !input.prefetch || (input.method !== "GET" && input.method !== "HEAD");

  if (countBurst) {
    checks.push({
      key: `burst:${input.ip}`,
      limit: RATE_LIMITS.burst.limit,
      windowMs: RATE_LIMITS.burst.windowMs,
    });
  }

  checks.push({
    key: `ip:${input.ip}`,
    limit: RATE_LIMITS.global.limit,
    windowMs: RATE_LIMITS.global.windowMs,
  });

  if (input.method !== "GET" && input.method !== "HEAD") {
    checks.push({
      key: `write:${input.ip}`,
      limit: RATE_LIMITS.write.limit,
      windowMs: RATE_LIMITS.write.windowMs,
    });
  }

  if (
    input.method !== "GET" &&
    input.method !== "HEAD" &&
    (AUTH_PATHS.has(input.path) || input.path.startsWith("/auth/"))
  ) {
    checks.push({
      key: `auth-page:${input.ip}`,
      limit: RATE_LIMITS.authPage.limit,
      windowMs: RATE_LIMITS.authPage.windowMs,
    });
  }

  return consumeSharedRateLimits(checks);
}
