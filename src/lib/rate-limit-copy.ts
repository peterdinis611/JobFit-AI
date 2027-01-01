export const RATE_LIMIT_MESSAGE = "Too many requests. Wait a moment, then retry.";

const RATE_LIMIT_WAIT = /^Too many requests\. Wait (\d+) seconds?, then retry\.$/;
const MAX_RETRY_AFTER = 15 * 60;

export function clampRetryAfter(value: number | string | null | undefined) {
  const seconds = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(seconds) || !seconds || seconds < 1) return 0;
  return Math.min(MAX_RETRY_AFTER, Math.ceil(seconds));
}

export function rateLimitMessage(retryAfter?: number | string | null) {
  const seconds = clampRetryAfter(retryAfter);
  if (!seconds) return RATE_LIMIT_MESSAGE;
  return `Too many requests. Wait ${seconds} second${seconds === 1 ? "" : "s"}, then retry.`;
}

export function parseRateLimitWait(message: string | undefined | null) {
  const text = message?.replace(/\s+/g, " ").trim() ?? "";
  if (!text) return 0;
  if (text === RATE_LIMIT_MESSAGE) return 60;
  const match = text.match(RATE_LIMIT_WAIT);
  return match ? clampRetryAfter(match[1]) : 0;
}

export function isRateLimitMessage(message: string | undefined | null) {
  return parseRateLimitWait(message) > 0;
}

export function retryAfterFromResponse(response: Response, body?: string) {
  return (
    clampRetryAfter(response.headers.get("Retry-After")) ||
    parseRateLimitWait(body) ||
    (response.status === 429 ? 60 : 0)
  );
}
