export class RateLimitError extends Error {
  retryAfter: number;

  constructor(retryAfter: number) {
    super("Too many requests. Wait a moment, then retry.");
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

const globalForRateLimit = globalThis as typeof globalThis & {
  jobfitRateLimit?: Map<string, Bucket>;
};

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
  prune(now);
  const store = buckets();
  const current = store.get(key);
  if (!current || current.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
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

export function assertRateLimit(key: string, limit: number, windowMs: number) {
  const result = consumeRateLimit(key, limit, windowMs);
  if (!result.ok) throw new RateLimitError(result.retryAfter);
  return result;
}

export function assertRateLimits(checks: RateLimitCheck[]) {
  const result = consumeRateLimits(checks);
  if (!result.ok) throw new RateLimitError(result.retryAfter);
  return result;
}

export function resetRateLimitStore() {
  buckets().clear();
}

export const RATE_LIMITS = {
  global: { limit: 300, windowMs: 60 * 1000 },
  write: { limit: 80, windowMs: 60 * 1000 },
  api: { limit: 60, windowMs: 10 * 60 * 1000 },
  authPage: { limit: 60, windowMs: 15 * 60 * 1000 },
  match: { limit: 8, windowMs: 10 * 60 * 1000 },
  linkedinImport: { limit: 10, windowMs: 10 * 60 * 1000 },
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

export function limitIncomingRequest(input: {
  ip: string;
  path: string;
  method: string;
}) {
  if (input.path === "/429") {
    return { ok: true as const, remaining: 0, retryAfter: 0 };
  }

  const checks: RateLimitCheck[] = [
    {
      key: `ip:${input.ip}`,
      limit: RATE_LIMITS.global.limit,
      windowMs: RATE_LIMITS.global.windowMs,
    },
  ];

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

  return consumeRateLimits(checks);
}
