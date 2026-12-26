import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/auth-form";
import { SignedInRedirect } from "@/components/auth/signed-in-redirect";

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
            <Link href="/sign-up" prefetch={true} className="underline underline-offset-4">
              Create one
            </Link>
          </>
        }
      >
        <SignInForm nextPath={nextPath} />
        <p className="text-sm text-muted-foreground">
          <Link href="/forgot-password" prefetch={true} className="underline underline-offset-4">
            Forgot password
          </Link>
        </p>
      </AuthShell>
    </>
  );
}
