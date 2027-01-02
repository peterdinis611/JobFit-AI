"use client";

import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { StatusScreen } from "@/components/app/status-screen";
import { useI18n } from "@/lib/i18n/provider";
import { styles } from "@/styles/app/(auth)/not-found.stylex";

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
