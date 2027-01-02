export const catalogHttpStatus = {
  "/401": 401,
  "/404": 404,
  "/429": 429,
  "/500": 500,
  "/502": 502,
  "/503": 503,
} as const;

export type CatalogStatusPath = keyof typeof catalogHttpStatus;

export function statusForPath(pathname: string) {
  return catalogHttpStatus[pathname as CatalogStatusPath];
}

const RETRY_BLOCKLIST = new Set(["/429", "/401", "/404", "/500", "/502", "/503"]);

function isSafeRetryPath(value: string) {
  if (!value.startsWith("/") || value.startsWith("//")) return false;
  if (value.includes("\\") || value.includes("://") || value.includes("@")) return false;
  // biome-ignore lint/suspicious/noControlCharactersInRegex: reject control characters in retry paths
  if (/[\u0000-\u001F\u007F]/.test(value)) return false;
  try {
    const decoded = decodeURIComponent(value);
    if (
      decoded.startsWith("//") ||
      decoded.includes("\\") ||
      decoded.includes("://") ||
      decoded.includes("@")
    ) {
      return false;
    }
  } catch {
    return false;
  }
  const pathname = value.split("?")[0] ?? value;
  return !RETRY_BLOCKLIST.has(pathname) && !pathname.startsWith("/auth/");
}

export function safeRetryPath(value: string | null | undefined, fallback = "/") {
  if (!value || !isSafeRetryPath(value)) return fallback;
  return value;
}

export function tooManyRequestsPath(nextPath?: string | null, retryAfter?: number) {
  const params = new URLSearchParams();
  const next = safeRetryPath(nextPath, "");
  if (next) params.set("next", next);
  const wait = Number.isFinite(retryAfter) ? Math.ceil(retryAfter ?? 0) : 0;
  if (wait > 0) params.set("wait", String(Math.min(wait, 15 * 60)));
  const query = params.toString();
  return query ? `/429?${query}` : "/429";
}

export function requestRetryPath(url: URL) {
  const next = new URL(url);
  next.searchParams.delete("_rsc");
  const path = `${next.pathname}${next.search}`;
  return safeRetryPath(path, "");
}
