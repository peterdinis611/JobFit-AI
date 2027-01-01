import type { Metadata } from "next";
import { Suspense } from "react";
import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/password-reset-forms";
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
    title: dict.auth.forgotTitle,
    description: dict.auth.forgotMeta,
    robots: { index: false, follow: false },
  };
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ForgotPasswordContent />
    </Suspense>
  );
}

async function ForgotPasswordContent() {
  const { dict } = await getRequestI18n();
  return (
    <AuthShell
      title={dict.auth.forgotTitle}
      description={dict.auth.forgotDescription}
      footer={
        <>
          {dict.auth.remembered}{" "}
          <Link href="/sign-in" prefetch={true} {...stylex.props(styles.underline)}>
            {dict.auth.signInTitle}
          </Link>
        </>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
