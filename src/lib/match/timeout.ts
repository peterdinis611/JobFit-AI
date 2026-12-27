export const MATCH_TIMEOUT_MS = 25_000;

export const MATCH_TIMEOUT_MESSAGE =
  "The comparison timed out. Retry when you are ready.";

export function isMatchTimeoutError(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const name = "name" in error ? String((error as { name?: unknown }).name ?? "") : "";
  if (name === "TimeoutError" || name === "AbortError") return true;
  const message =
    error instanceof Error ? error.message : String((error as { message?: unknown }).message ?? "");
  return /timed out|timeout/i.test(message);
}
