"use client";

import * as stylex from "@stylexjs/stylex";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LocaleFlag } from "@/components/i18n/locale-flag";
import { isLocale, locales, localeLabels } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/provider";
import { setLocaleAction } from "@/lib/i18n/set-locale";
import { styles } from "@/styles/components/i18n/language-switcher.stylex";

export function LanguageSwitcher({
  compact = true,
}: {
  compact?: boolean;
}) {
  const { locale, dict } = useI18n();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const current = localeLabels[locale];

  return (
    <Select
      value={locale}
      disabled={pending}
      onValueChange={(value) => {
        if (!isLocale(value) || value === locale) return;
        startTransition(async () => {
          await setLocaleAction(value);
          router.refresh();
        });
      }}
    >
      <SelectTrigger
        aria-label={dict.language.label}
        data-pending={pending || undefined}
        xstyle={[styles.trigger, compact ? null : styles.triggerField]}
      >
        <SelectValue>
          <span {...stylex.props(styles.value)}>
            <LocaleFlag locale={locale} size="sm" />
            <span {...stylex.props(styles.code)}>{current.short}</span>
            {compact ? null : (
              <span {...stylex.props(styles.native)}>{current.native}</span>
            )}
          </span>
        </SelectValue>
      </SelectTrigger>
      <SelectContent position="popper" align="end" sideOffset={8} xstyle={styles.menu}>
        <SelectGroup>
          <SelectLabel xstyle={styles.label}>{dict.language.label}</SelectLabel>
          {locales.map((code) => {
            const active = locale === code;
            return (
              <SelectItem key={code} value={code} lang={code} xstyle={styles.item}>
                <span {...stylex.props(styles.itemValue)}>
                  <LocaleFlag locale={code} />
                  <span
                    {...stylex.props(
                      styles.itemCode,
                      active ? styles.itemCodeActive : null,
                    )}
                  >
                    {localeLabels[code].short}
                  </span>
                  {localeLabels[code].native}
                </span>
              </SelectItem>
            );
          })}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
