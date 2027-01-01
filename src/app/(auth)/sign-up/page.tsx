import type { Metadata } from "next";
import { Suspense } from "react";
import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignUpForm } from "@/components/auth/auth-form";
import { SignedInRedirect } from "@/components/auth/signed-in-redirect";
import { JsonLd } from "@/components/seo/json-ld";
import { publicPageMetadata, signUpJsonLd } from "@/lib/seo";

const styles = stylex.create({
  underline: {
    textDecoration: "underline",
    textUnderlineOffset: 4,
  },
});

export const metadata: Metadata = publicPageMetadata({
  title: "Create account",
  description: "Create a jobfitAI account, save your resume, and check the next job opening.",
  path: "/sign-up",
});

export default function SignUpPage() {
  return (
    <>
      <Suspense fallback={null}>
        <JsonLd data={signUpJsonLd()} />
      </Suspense>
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
            <Link href="/sign-in" prefetch={true} {...stylex.props(styles.underline)}>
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
