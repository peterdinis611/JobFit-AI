import type { Metadata } from "next";
import { Suspense } from "react";
import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/auth-form";
import { SignedInRedirect } from "@/components/auth/signed-in-redirect";
import { getRequestI18n } from "@/lib/i18n/get-locale";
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

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getRequestI18n();
  return {
    title: dict.auth.signInTitle,
    description: dict.auth.signInMeta,
    alternates: {
      canonical: "/sign-in",
    },
    robots: {
      index: false,
      follow: true,
    },
  };
}

export default function SignInPage({
  searchParams,
}: PageProps<"/sign-in">) {
  return (
    <Suspense
      fallback={
        <span className="sr-only" role="status">
          …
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
  const { dict } = await getRequestI18n();

  return (
    <>
      <SignedInRedirect nextPath={nextPath} />
      <AuthShell
        title={dict.auth.signInTitle}
        description={dict.auth.signInDescription}
        footer={
          <>
            {dict.auth.noAccount}{" "}
            <Link href="/sign-up" prefetch={true} {...stylex.props(styles.underline)}>
              {dict.auth.createOne}
            </Link>
          </>
        }
      >
        <SignInForm nextPath={nextPath} />
        <p {...stylex.props(styles.forgot)}>
          <Link href="/forgot-password" prefetch={true} {...stylex.props(styles.underline)}>
            {dict.auth.forgot}
          </Link>
        </p>
      </AuthShell>
    </>
  );
}
