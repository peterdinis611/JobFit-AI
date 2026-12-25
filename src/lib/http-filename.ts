export function safeFilename(name: string | null | undefined, fallback = "resume") {
  const base = (name ?? "").split(/[/\\]/).pop()?.trim() || fallback;
  const cleaned = base
    .replace(/[\r\n"]/g, "")
    .replace(/[^\w.\- ()[\]]+/g, "_")
    .slice(0, 120)
    .trim();
  return cleaned || fallback;
}

export function contentDisposition(
  filename: string,
  type: "inline" | "attachment",
) {
  const safe = safeFilename(filename);
  return `${type}; filename="${safe}"`;
}
