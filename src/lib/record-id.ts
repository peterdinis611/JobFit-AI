const RECORD_ID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isRecordId(value: string | null | undefined) {
  return Boolean(value && RECORD_ID.test(value));
}

export function assertRecordId(value: string, message = "Invalid id.") {
  if (!isRecordId(value)) {
    throw new Error(message);
  }
}
