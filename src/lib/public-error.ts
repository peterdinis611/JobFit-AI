const INTERNAL_ERROR =
  /updateTag|revalidateTag|Server Action|Route Handler|cache tags|digest:|NEXT_|ECONN|postgres|drizzle/i;

export function publicErrorMessage(
  message: string | undefined,
  fallback: string,
) {
  const text = message?.replace(/\s+/g, " ").trim() ?? "";
  if (!text) return fallback;
  if (text.length > 220 || INTERNAL_ERROR.test(text)) return fallback;
  return text;
}
