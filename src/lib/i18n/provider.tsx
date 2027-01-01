"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { defaultLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary, type Dictionary } from "@/lib/i18n/dictionary";

type I18nValue = {
  locale: Locale;
  dict: Dictionary;
};

const I18nContext = createContext<I18nValue>({
  locale: defaultLocale,
  dict: getDictionary(defaultLocale),
});

let activeDictionary = getDictionary(defaultLocale);

export function currentDictionary() {
  return activeDictionary;
}

export function I18nProvider({
  locale,
  dict,
  children,
}: {
  locale: Locale;
  dict: Dictionary;
  children: ReactNode;
}) {
  useEffect(() => {
    activeDictionary = dict;
    document.documentElement.lang = locale;
  }, [dict, locale]);

  return <I18nContext.Provider value={{ locale, dict }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
