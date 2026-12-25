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

const globalForRateLimit = globalThis as typeof globalThis & {
  jobfitRateLimit?: Map<string, Bucket>;
};

function buckets() {
  if (!globalForRateLimit.jobfitRateLimit) {
    globalForRateLimit.jobfitRateLimit = new Map();
  }
  return globalForRateLimit.jobfitRateLimit;
}

export function consumeRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now(),
) {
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

export function assertRateLimit(key: string, limit: number, windowMs: number) {
  const result = consumeRateLimit(key, limit, windowMs);
  if (!result.ok) throw new RateLimitError(result.retryAfter);
  return result;
}

export function resetRateLimitStore() {
  buckets().clear();
}

export const RATE_LIMITS = {
  match: { limit: 8, windowMs: 10 * 60 * 1000 },
  resume: { limit: 10, windowMs: 10 * 60 * 1000 },
  file: { limit: 30, windowMs: 10 * 60 * 1000 },
  auth: { limit: 8, windowMs: 15 * 60 * 1000 },
  email: { limit: 5, windowMs: 15 * 60 * 1000 },
} as const;
