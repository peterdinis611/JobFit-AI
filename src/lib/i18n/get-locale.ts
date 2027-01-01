import { cookies, headers } from "next/headers";
import { LOCALE_COOKIE, isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { negotiateLocale } from "@/lib/i18n/negotiate";

export async function getLocale(): Promise<Locale> {
  const stored = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(stored)) return stored;
  return negotiateLocale((await headers()).get("accept-language"));
}

export async function getRequestI18n() {
  const locale = await getLocale();
  return { locale, dict: getDictionary(locale) };
}
