import type { Metadata } from "next";
import { Suspense } from "react";
import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/auth-form";
import { SignedInRedirect } from "@/components/auth/signed-in-redirect";
import { color } from "@/styles/tokens.stylex";

const styles = stylex.create({
  underline: {
    textDecoration: "underline",
    textUnderlineOffset: 4,
  },
  forgot: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
});

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to jobfitAI and compare your saved resume with a job opening.",
  alternates: {
    canonical: "/sign-in",
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function SignInPage({
  searchParams,
}: PageProps<"/sign-in">) {
  return (
    <Suspense
      fallback={
        <span className="sr-only" role="status">
          Checking session
        </span>
      }
    >
      <SignInContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SignInContent({
  searchParams,
}: Pick<PageProps<"/sign-in">, "searchParams">) {
  const params = await searchParams;
  const nextPath = typeof params.next === "string" ? params.next : undefined;

  return (
    <>
      <SignedInRedirect nextPath={nextPath} />
      <AuthShell
        title="Sign in"
        description="Return to your resume and the next job opening."
        footer={
          <>
            No account yet?{" "}
            <Link href="/sign-up" prefetch={true} {...stylex.props(styles.underline)}>
              Create one
            </Link>
          </>
        }
      >
        <SignInForm nextPath={nextPath} />
        <p {...stylex.props(styles.forgot)}>
          <Link href="/forgot-password" prefetch={true} {...stylex.props(styles.underline)}>
            Forgot password
          </Link>
        </p>
      </AuthShell>
    </>
  );
}
