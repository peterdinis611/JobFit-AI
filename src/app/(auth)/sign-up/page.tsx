import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignUpForm } from "@/components/auth/auth-form";
import { SignedInRedirect } from "@/components/auth/signed-in-redirect";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a jobfitAI account, save your resume, and check the next job opening.",
  alternates: {
    canonical: "/sign-up",
  },
};

export default function SignUpPage() {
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
        title="New account"
        description="Create the account, then save the first resume."
        footer={
          <>
            Already have an account?{" "}
            <Link href="/sign-in" prefetch={true} className="underline underline-offset-4">
              Sign in
            </Link>
          </>
        }
      >
        <SignUpForm />
      </AuthShell>
    </>
  );
}
