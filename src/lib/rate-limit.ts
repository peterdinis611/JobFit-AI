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
const SHARED_STORE_TIMEOUT_MS = 1_500;
const SHARED_STORE_FIRST_TIMEOUT_MS = 4_000;
const SHARED_STORE_COOLDOWN_MS = 15_000;
// biome-ignore lint/suspicious/noControlCharactersInRegex: rate-limit keys must reject control characters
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
  jobfitRateLimitReady?: boolean;
  jobfitRateLimitLoggedFallback?: boolean;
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
  if (process.env.RATE_LIMIT_STORE !== "postgres" && process.env.NODE_ENV !== "production") {
    return false;
  }
  if (sharedStoreUnavailable()) return false;
  return true;
}

function sharedStoreTimeoutMs() {
  return globalForRateLimit.jobfitRateLimitReady
    ? SHARED_STORE_TIMEOUT_MS
    : SHARED_STORE_FIRST_TIMEOUT_MS;
}

function logSharedStoreFallback(error: unknown) {
  if (globalForRateLimit.jobfitRateLimitLoggedFallback) return;
  globalForRateLimit.jobfitRateLimitLoggedFallback = true;
  console.error("Shared rate limit fell back to process memory", error);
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

type SharedRateLimitRow = {
  key: string;
  count: number;
  reset_at: Date | string;
};

function sharedRows(result: unknown): SharedRateLimitRow[] {
  if (Array.isArray(result)) return result as SharedRateLimitRow[];
  if (result && typeof result === "object" && "rows" in result) {
    return ((result as { rows?: SharedRateLimitRow[] }).rows ?? []) as SharedRateLimitRow[];
  }
  return [];
}

async function upsertSharedRateLimits(checks: RateLimitCheck[], now: number) {
  const { sql } = await import("drizzle-orm");
  const { getRateLimitDb } = await import("@/server/db");
  const nowAt = new Date(now).toISOString();
  const values = checks.map((check) => {
    const resetAt = new Date(now + check.windowMs).toISOString();
    return sql`(${check.key}, 1, ${resetAt})`;
  });

  return getRateLimitDb().execute(sql`
    insert into rate_limits (key, count, reset_at)
    values ${sql.join(values, sql`, `)}
    on conflict (key) do update set
      count = case
        when rate_limits.reset_at <= ${nowAt} then 1
        else rate_limits.count + 1
      end,
      reset_at = case
        when rate_limits.reset_at <= ${nowAt} then excluded.reset_at
        else rate_limits.reset_at
      end
    returning key, count, reset_at
  `);
}

async function pruneExpiredRateLimits() {
  if (Math.random() > 0.02) return;
  const { sql } = await import("drizzle-orm");
  const { getRateLimitDb } = await import("@/server/db");
  await getRateLimitDb().execute(sql`
    delete from rate_limits
    where reset_at < now() - interval '1 hour'
  `);
}

async function consumeSharedRateLimits(checks: RateLimitCheck[], now = Date.now()) {
  const safeChecks = checks.map((check) => ({
    ...check,
    key: safeRateLimitKey(check.key),
  }));
  const local = consumeRateLimits(safeChecks, now);
  if (!local.ok) return local;

  const { isDatabaseConfigured } = await import("@/server/db");
  if (!sharedStoreEnabled() || !isDatabaseConfigured() || safeChecks.length === 0) {
    return local;
  }

  try {
    const rows = sharedRows(
      await withTimeout(upsertSharedRateLimits(safeChecks, now), sharedStoreTimeoutMs()),
    );
    if (rows.length === 0) return local;

    globalForRateLimit.jobfitRateLimitReady = true;
    globalForRateLimit.jobfitRateLimitLoggedFallback = false;
    void pruneExpiredRateLimits().catch(() => {});

    const byKey = new Map(rows.map((row) => [row.key, row]));
    let retryAfter = 0;
    for (const check of safeChecks) {
      const row = byKey.get(check.key);
      if (!row) continue;
      if (row.count > check.limit) {
        const resetMs = new Date(row.reset_at).getTime();
        retryAfter = Math.max(retryAfter, Math.max(1, Math.ceil((resetMs - now) / 1000)));
      }
    }
    if (retryAfter > 0) {
      return { ok: false as const, remaining: 0, retryAfter };
    }
    return { ok: true as const, remaining: 0, retryAfter: 0 };
  } catch (error) {
    markSharedStoreUnavailable();
    logSharedStoreFallback(error);
    return local;
  }
}

async function consumeSharedRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now(),
) {
  const result = await consumeSharedRateLimits([{ key, limit, windowMs }], now);
  if (!result.ok) return result;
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
  globalForRateLimit.jobfitRateLimitReady = false;
  globalForRateLimit.jobfitRateLimitLoggedFallback = false;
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

  if (input.prefetch && (input.method === "GET" || input.method === "HEAD")) {
    return consumeRateLimits(checks);
  }

  return consumeSharedRateLimits(checks);
}
