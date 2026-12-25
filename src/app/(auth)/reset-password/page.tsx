import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/password-reset-forms";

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
          <Link href="/forgot-password" prefetch={true} className="underline underline-offset-4">
            Request another
          </Link>
        </>
      }
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}
