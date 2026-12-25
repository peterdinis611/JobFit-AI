export const CONNECTION_TIMEOUT_MESSAGE =
  "The request timed out. Retry when you are ready.";

const CONNECTION_PATTERNS = [
  "failed to fetch",
  "load failed",
  "networkerror",
  "network request failed",
  "fetch failed",
  "the internet connection appears to be offline",
  "network connection was lost",
  "timed out",
  "timeout",
  "err_connection",
  "err_network",
  "err_internet_disconnected",
  "econnreset",
  "econnrefused",
  "etimedout",
  "connect_timeout",
  "connection_closed",
  "57014",
  "statement timeout",
  "canceling statement due to statement timeout",
];

function errorText(error: unknown): string {
  if (!error) return "";
  if (typeof error === "string") return error;
  if (error instanceof Error) {
    return `${error.name} ${error.message} ${errorText(error.cause)}`.trim();
  }
  if (typeof error === "object") {
    const record = error as { message?: unknown; cause?: unknown; code?: unknown };
    return `${record.code ?? ""} ${record.message ?? ""} ${errorText(record.cause)}`.trim();
  }
  return "";
}

export function isAbortError(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const name = "name" in error ? String((error as { name?: unknown }).name ?? "") : "";
  return name === "AbortError" || name === "TimeoutError";
}

export function isConnectionError(error: unknown) {
  if (isAbortError(error)) return false;
  const text = errorText(error).toLowerCase();
  if (!text) return false;
  return CONNECTION_PATTERNS.some((pattern) => text.includes(pattern));
}

export function isNextControlFlowError(error: unknown) {
  if (!error || typeof error !== "object" || !("digest" in error)) return false;
  const digest = String((error as { digest?: unknown }).digest ?? "");
  return (
    digest.startsWith("NEXT_REDIRECT") ||
    digest.startsWith("NEXT_NOT_FOUND") ||
    digest.startsWith("NEXT_HTTP_ERROR_FALLBACK")
  );
}
