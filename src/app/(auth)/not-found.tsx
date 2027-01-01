"use client";

import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { StatusScreen } from "@/components/app/status-screen";
import { useI18n } from "@/lib/i18n/provider";
import { color, radius } from "@/styles/tokens.stylex";

const styles = stylex.create({
  action: {
    display: "inline-flex",
    height: "2.75rem",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.xl,
    backgroundColor: color.primary,
    paddingInline: "1rem",
    fontSize: "0.875rem",
    fontWeight: 500,
    color: color.primaryForeground,
    textDecoration: "none",
  },
});

export default function AuthNotFound() {
  const { dict } = useI18n();
  return (
    <StatusScreen
      code="404"
      title={dict.extra.authMissingTitle}
      description={dict.extra.authMissingCopy}
      homeHref="/"
      homeLabel={dict.common.backHome}
      action={
        <Link
          href="/sign-in"
          prefetch={true}
          {...stylex.props(styles.action)}
        >
          {dict.status.pages["401"].primaryLabel}
        </Link>
      }
    />
  );
}
