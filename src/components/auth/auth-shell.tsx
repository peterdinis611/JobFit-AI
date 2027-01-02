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
import { styles } from "@/styles/components/auth/auth-shell.stylex";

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
