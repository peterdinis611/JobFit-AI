"use client";

import * as stylex from "@stylexjs/stylex";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { locales, localeLabels } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/provider";
import { setLocaleAction } from "@/lib/i18n/set-locale";
import { styles } from "@/styles/components/i18n/language-switcher.stylex";

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, dict } = useI18n();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <div
      {...stylex.props(styles.group)}
      role="group"
      aria-label={dict.language.label}
      data-pending={pending || undefined}
    >
      {locales.map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            aria-pressed={active}
            aria-label={`${dict.language.switchTo}: ${localeLabels[code].native}`}
            disabled={pending || active}
            {...stylex.props(styles.option, active ? styles.active : null)}
            onClick={() => {
              startTransition(async () => {
                await setLocaleAction(code);
                router.refresh();
              });
            }}
          >
            {compact ? localeLabels[code].short : localeLabels[code].short}
          </button>
        );
      })}
    </div>
  );
}
