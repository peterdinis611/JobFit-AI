import type { Metadata } from "next";
import { Suspense } from "react";
import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/password-reset-forms";
import { getRequestI18n } from "@/lib/i18n/get-locale";

const styles = stylex.create({
  underline: {
    textDecoration: "underline",
    textUnderlineOffset: 4,
  },
});

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getRequestI18n();
  return {
    title: dict.auth.resetTitle,
    description: dict.auth.resetMeta,
    robots: { index: false, follow: false },
  };
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordContent />
    </Suspense>
  );
}

async function ResetPasswordContent() {
  const { dict } = await getRequestI18n();
  return (
    <AuthShell
      title={dict.auth.resetTitle}
      description={dict.auth.resetDescription}
      footer={
        <>
          {dict.auth.needLink}{" "}
          <Link href="/forgot-password" prefetch={true} {...stylex.props(styles.underline)}>
            {dict.auth.requestAnother}
          </Link>
        </>
      }
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}
