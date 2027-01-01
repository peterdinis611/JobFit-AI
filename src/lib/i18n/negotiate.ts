import { defaultLocale, isLocale, type Locale } from "@/lib/i18n/config";

function rankedLanguages(header: string) {
  return header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.find((param) => param.trim().startsWith("q="));
      const quality = q ? Number(q.trim().slice(2)) : 1;
      return {
        tag: tag.trim().toLowerCase(),
        quality: Number.isFinite(quality) ? quality : 0,
      };
    })
    .filter((item) => item.tag && item.quality > 0)
    .sort((left, right) => right.quality - left.quality);
}

export function localeFromTag(tag: string): Locale | null {
  if (tag === "sk" || tag.startsWith("sk-")) return "sk";
  if (tag === "cs" || tag.startsWith("cs-") || tag === "cz" || tag.startsWith("cz-")) return "cs";
  if (tag === "en" || tag.startsWith("en-")) return "en";
  return null;
}

export function negotiateLocale(header: string | null | undefined): Locale {
  if (!header?.trim()) return defaultLocale;
  for (const { tag } of rankedLanguages(header)) {
    const locale = localeFromTag(tag);
    if (locale) return locale;
    if (isLocale(tag)) return tag;
  }
  return defaultLocale;
}
