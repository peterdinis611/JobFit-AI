const BLOCKED_KEYS = new Set(["__proto__", "prototype", "constructor"]);

export function parseJsonSafe(raw: string): unknown {
  return JSON.parse(raw, (key, value) => {
    if (BLOCKED_KEYS.has(key)) return undefined;
    return value;
  });
}
