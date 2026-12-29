export function foldEmail(value: string) {
  return value.normalize("NFKC").toLowerCase();
}

export function normalizeEmail(value: string) {
  return foldEmail(value).trim();
}

export function normalizeDisplayName(value: string) {
  return value.normalize("NFKC").trim().replace(/\s+/g, " ").slice(0, 80);
}
