import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/auth-form";
import { SignedInRedirect } from "@/components/auth/signed-in-redirect";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to jobfitAI and compare your saved resume with a job opening.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function SignInPage() {
  return (
    <>
      <Suspense
        fallback={
          <span className="sr-only" role="status">
            Checking session
          </span>
        }
      >
        <SignedInRedirect />
      </Suspense>
      <AuthShell
        title="Sign in"
        description="Return to your resume and the next job opening."
        footer={
          <>
            No account yet?{" "}
            <Link href="/sign-up" className="underline underline-offset-4">
              Create one
            </Link>
          </>
        }
      >
        <SignInForm />
        <p className="text-sm text-muted-foreground">
          <Link href="/forgot-password" className="underline underline-offset-4">
            Forgot password
          </Link>
        </p>
      </AuthShell>
    </>
  );
}
