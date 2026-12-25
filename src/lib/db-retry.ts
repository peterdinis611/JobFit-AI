const TRANSIENT_CODES = new Set([
  "57P01",
  "53300",
  "57014",
  "08006",
  "08001",
  "ECONNRESET",
  "CONNECT_TIMEOUT",
  "CONNECTION_CLOSED",
]);

const DATABASE_ERROR_CODES = new Set([
  ...TRANSIENT_CODES,
  "57014",
  "23505",
  "42P01",
]);

function errorRecord(error: unknown) {
  if (!error || typeof error !== "object") return null;
  return error as {
    code?: string;
    name?: string;
    message?: string;
    cause?: unknown;
  };
}

export function errorCode(error: unknown): string {
  const record = errorRecord(error);
  if (!record) return "";
  if (record.code) return record.code;
  return errorCode(record.cause);
}

export function isDatabaseError(error: unknown) {
  const record = errorRecord(error);
  if (!record) return false;
  if (record.message?.startsWith("Failed query:")) return true;
  if (record.name === "PostgresError" || record.name === "DrizzleQueryError") {
    return true;
  }
  if (record.code && DATABASE_ERROR_CODES.has(record.code)) return true;
  return isDatabaseError(record.cause);
}

export function isTransientDbError(error: unknown) {
  return TRANSIENT_CODES.has(errorCode(error));
}

export async function withDbRetry<T>(fn: () => Promise<T>, attempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (!isTransientDbError(error) || attempt === attempts) throw error;
      await new Promise((resolve) => setTimeout(resolve, 150 * attempt));
    }
  }
  throw lastError;
}
