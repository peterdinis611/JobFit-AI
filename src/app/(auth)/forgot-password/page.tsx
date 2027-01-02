import type { Metadata } from "next";
import { Suspense } from "react";
import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/password-reset-forms";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { getRequestI18n } from "@/lib/i18n/get-locale";
import { styles } from "@/styles/app/(auth)/forgot-password/page.stylex";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getRequestI18n();
  return {
    title: dict.auth.forgotTitle,
    description: dict.auth.forgotMeta,
    robots: { index: false, follow: false },
  };
}

export default function ForgotPasswordPage({
  searchParams,
}: PageProps<"/forgot-password">) {
  return (
    <Suspense fallback={null}>
      <ForgotPasswordContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ForgotPasswordContent({
  searchParams,
}: Pick<PageProps<"/forgot-password">, "searchParams">) {
  const params = await searchParams;
  const expired = params.expired === "1";
  const { dict } = await getRequestI18n();
  return (
    <AuthShell
      title={expired ? dict.auth.resetExpiredTitle : dict.auth.forgotTitle}
      description={expired ? dict.auth.resetExpiredDescription : dict.auth.forgotDescription}
      footer={
        <>
          {dict.auth.remembered}{" "}
          <Link href="/sign-in" prefetch={true} {...stylex.props(styles.underline)}>
            {dict.auth.signInTitle}
          </Link>
        </>
      }
    >
      {expired ? (
        <Alert>
          <AlertDescription>{dict.auth.resetExpiredAlert}</AlertDescription>
        </Alert>
      ) : null}
      <ForgotPasswordForm />
    </AuthShell>
  );
}
