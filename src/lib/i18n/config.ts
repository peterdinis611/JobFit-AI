export const locales = ["en", "sk", "cs"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export const LOCALE_COOKIE = "jobfit.locale";

export const localeLabels: Record<Locale, { short: string; native: string }> = {
  en: { short: "EN", native: "English" },
  sk: { short: "SK", native: "Slovenčina" },
  cs: { short: "CS", native: "Čeština" },
};

export const localeTags: Record<Locale, string> = {
  en: "en",
  sk: "sk",
  cs: "cs",
};

export const ogLocales: Record<Locale, string> = {
  en: "en_US",
  sk: "sk_SK",
  cs: "cs_CZ",
};

export function isLocale(value: string | null | undefined): value is Locale {
  return locales.includes(value as Locale);
}

export function fill(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ""));
}
