import type { Metadata } from "next";
import { Suspense } from "react";
import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignUpForm } from "@/components/auth/auth-form";
import { SignedInRedirect } from "@/components/auth/signed-in-redirect";
import { JsonLd } from "@/components/seo/json-ld";
import { getRequestI18n } from "@/lib/i18n/get-locale";
import { publicPageMetadata, signUpJsonLd } from "@/lib/seo";

const styles = stylex.create({
  underline: {
    textDecoration: "underline",
    textUnderlineOffset: 4,
  },
});

export async function generateMetadata(): Promise<Metadata> {
  const { dict, locale } = await getRequestI18n();
  return publicPageMetadata({
    title: dict.auth.signUpMetaTitle,
    description: dict.auth.signUpMeta,
    path: "/sign-up",
    locale,
  });
}

export default function SignUpPage() {
  return (
    <>
      <Suspense fallback={null}>
        <SignUpJsonLd />
      </Suspense>
      <Suspense
        fallback={
          <span className="sr-only" role="status">
            …
          </span>
        }
      >
        <SignedInRedirect />
      </Suspense>
      <Suspense fallback={null}>
        <SignUpContent />
      </Suspense>
    </>
  );
}

async function SignUpJsonLd() {
  const { locale } = await getRequestI18n();
  return <JsonLd data={signUpJsonLd(locale)} />;
}

async function SignUpContent() {
  const { dict } = await getRequestI18n();
  return (
    <AuthShell
      title={dict.auth.signUpTitle}
      description={dict.auth.signUpDescription}
      footer={
        <>
          {dict.auth.haveAccount}{" "}
          <Link href="/sign-in" prefetch={true} {...stylex.props(styles.underline)}>
            {dict.auth.signInTitle}
          </Link>
        </>
      }
    >
      <SignUpForm />
    </AuthShell>
  );
}
