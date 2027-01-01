"use client";

import * as stylex from "@stylexjs/stylex";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { locales, localeLabels } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/provider";
import { setLocaleAction } from "@/lib/i18n/set-locale";
import { color, radius } from "@/styles/tokens.stylex";

const styles = stylex.create({
  group: {
    display: "inline-flex",
    alignItems: "center",
    height: "2.25rem",
    padding: "0.15rem",
    gap: "0.1rem",
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
  },
  option: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    color: color.mutedForeground,
    minWidth: "2rem",
    height: "1.9rem",
    paddingInline: "0.45rem",
    borderRadius: "0.7rem",
    fontSize: "0.7rem",
    fontWeight: 600,
    letterSpacing: "0.08em",
    cursor: "pointer",
    outline: "none",
    ":hover": {
      color: color.foreground,
    },
    ":focus-visible": {
      boxShadow: "0 0 0 3px color-mix(in srgb, var(--primary) 40%, transparent)",
    },
  },
  active: {
    backgroundColor: color.primary,
    color: color.primaryForeground,
    ":hover": {
      color: color.primaryForeground,
    },
  },
});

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
