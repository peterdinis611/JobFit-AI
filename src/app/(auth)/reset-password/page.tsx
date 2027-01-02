import type { Metadata } from "next";
import { Suspense } from "react";
import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/password-reset-forms";
import { getRequestI18n } from "@/lib/i18n/get-locale";
import { isPasswordResetExpired } from "@/lib/password-reset";
import { createServerSupabase } from "@/lib/supabase/server";
import { styles } from "@/styles/app/(auth)/reset-password/page.stylex";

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
  const supabase = await createServerSupabase();
  if (supabase) {
    const { data } = await supabase.auth.getUser();
    if (data.user && isPasswordResetExpired(data.user.recovery_sent_at)) {
      redirect("/forgot-password?expired=1");
    }
  }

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
