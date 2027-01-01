import type { Metadata } from "next";
import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/password-reset-forms";

const styles = stylex.create({
  underline: {
    textDecoration: "underline",
    textUnderlineOffset: 4,
  },
});

export const metadata: Metadata = {
  title: "Forgot password",
  description: "Send a password reset link for jobfitAI.",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Forgot password"
      description="Enter the account email. If it exists, a reset link will arrive."
      footer={
        <>
          Remembered it?{" "}
          <Link href="/sign-in" prefetch={true} {...stylex.props(styles.underline)}>
            Sign in
          </Link>
        </>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
