import { defaultLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";

/**
 * Format an ISO timestamp deterministically in UTC so SSR and client hydration always match.
 */
export function formatWhen(value: string, locale: Locale = defaultLocale): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  const day = date.getUTCDate();
  const month = getDictionary(locale).months[date.getUTCMonth()];
  const year = date.getUTCFullYear();
  const hours = String(date.getUTCHours()).padStart(2, "0");
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");

  return `${day} ${month} ${year}, ${hours}:${minutes}`;
}

