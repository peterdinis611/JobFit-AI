import type { Metadata } from "next";
import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/password-reset-forms";

const styles = stylex.create({
  underline: {
    textDecoration: "underline",
    textUnderlineOffset: 4,
  },
});

export const metadata: Metadata = {
  title: "Reset password",
  description: "Choose a new password for jobfitAI.",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="New password"
      description="Set a new password for this account, then continue to the workspace."
      footer={
        <>
          Need a new link?{" "}
          <Link href="/forgot-password" prefetch={true} {...stylex.props(styles.underline)}>
            Request another
          </Link>
        </>
      }
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}
