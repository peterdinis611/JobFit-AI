import type { Locale } from "@/lib/i18n/config";
import { cs } from "@/lib/i18n/dictionaries/cs";
import { en, type Dictionary } from "@/lib/i18n/dictionaries/en";
import { sk } from "@/lib/i18n/dictionaries/sk";

const dictionaries: Record<Locale, Dictionary> = { en, sk, cs };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export type { Dictionary };
