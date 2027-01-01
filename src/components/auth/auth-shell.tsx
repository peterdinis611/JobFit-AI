"use client";

import type { ReactNode } from "react";
import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { AuthAside } from "@/components/auth/auth-aside";
import { BrandMark } from "@/components/brand/brand-mark";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { useI18n } from "@/lib/i18n/provider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { isSupabaseConfigured } from "@/lib/supabase/keys";
import { color } from "@/styles/tokens.stylex";

const styles = stylex.create({
  main: {
    position: "relative",
    display: "grid",
    minHeight: "100svh",
    backgroundColor: color.background,
    color: color.foreground,
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 1024px)": "minmax(0, 1.05fr) minmax(0, 0.95fr)",
    },
  },
  panel: {
    position: "relative",
    display: "grid",
    placeItems: "center",
    paddingInline: "1.25rem",
    paddingBlock: "2.5rem",
  },
  theme: {
    position: "absolute",
    top: "1.25rem",
    right: "1.25rem",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  },
  card: {
    width: "100%",
    maxWidth: 420,
    borderRadius: "1rem",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: "1.5rem",
    boxShadow: "0 18px 40px color-mix(in srgb, var(--foreground) 8%, transparent)",
  },
  brand: {
    display: {
      default: "block",
      "@media (min-width: 1024px)": "none",
    },
  },
  title: {
    marginTop: {
      default: "1rem",
      "@media (min-width: 1024px)": 0,
    },
    fontSize: "1.5rem",
    letterSpacing: "-0.04em",
  },
  description: {
    marginTop: "0.5rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  body: {
    marginTop: "1.5rem",
    display: "grid",
    gap: "1rem",
  },
  footer: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
});

export function AuthShell({
  title,
  description,
  footer,
  children,
}: {
  title: string;
  description: string;
  footer: ReactNode;
  children: ReactNode;
}) {
  const { dict } = useI18n();
  return (
    <main {...stylex.props(styles.main)}>
      <AuthAside />
      <section {...stylex.props(styles.panel)}>
        <div {...stylex.props(styles.theme)}>
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
        <div {...stylex.props(styles.card)}>
          <div {...stylex.props(styles.brand)}>
            <BrandMark />
          </div>
          <h1 {...stylex.props(styles.title)}>{title}</h1>
          <p {...stylex.props(styles.description)}>{description}</p>
          <div {...stylex.props(styles.body)}>
            {!isSupabaseConfigured() ? (
              <Alert>
                <AlertTitle>{dict.auth.disconnected}</AlertTitle>
                <AlertDescription>{dict.auth.disconnectedDetail}</AlertDescription>
              </Alert>
            ) : (
              children
            )}
            <p {...stylex.props(styles.footer)}>{footer}</p>
          </div>
        </div>
      </section>
      <Link href="/" prefetch={true} className="sr-only">
        {dict.auth.backHome}
      </Link>
    </main>
  );
}
