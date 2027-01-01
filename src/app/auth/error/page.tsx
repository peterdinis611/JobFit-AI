import type { Metadata } from "next";
import { Suspense } from "react";
import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { getRequestI18n } from "@/lib/i18n/get-locale";
import { color, radius } from "@/styles/tokens.stylex";

const styles = stylex.create({
  underline: {
    textDecoration: "underline",
    textUnderlineOffset: 4,
  },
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

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getRequestI18n();
  return {
    title: dict.extra.linkExpiredMeta,
    description: dict.extra.linkExpiredMetaDesc,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default function AuthErrorPage() {
  return (
    <Suspense fallback={null}>
      <AuthErrorContent />
    </Suspense>
  );
}

async function AuthErrorContent() {
  const { dict } = await getRequestI18n();
  return (
    <AuthShell
      title={dict.extra.linkExpiredTitle}
      description={dict.extra.linkExpiredDesc}
      footer={
        <>
          {dict.extra.needAccount}{" "}
          <Link href="/sign-up" prefetch={true} {...stylex.props(styles.underline)}>
            {dict.extra.createOne}
          </Link>
        </>
      }
    >
      <Alert>
        <AlertDescription>
          {dict.extra.linkExpiredAlert}
        </AlertDescription>
      </Alert>
      <Link
        href="/sign-in"
        prefetch={true}
        {...stylex.props(styles.action)}
      >
        {dict.extra.errAuthHome}
      </Link>
    </AuthShell>
  );
}
