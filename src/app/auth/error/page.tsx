import type { Metadata } from "next";
import { Suspense } from "react";
import * as stylex from "@stylexjs/stylex";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { getRequestI18n } from "@/lib/i18n/get-locale";
import { styles } from "@/styles/app/auth/error/page.stylex";

export async function generateMetadata({
  searchParams,
}: PageProps<"/auth/error">): Promise<Metadata> {
  const params = await searchParams;
  const reset = params.reason === "reset";
  const { dict } = await getRequestI18n();
  return {
    title: reset ? dict.extra.resetLinkExpiredMeta : dict.extra.linkExpiredMeta,
    description: reset ? dict.extra.resetLinkExpiredMetaDesc : dict.extra.linkExpiredMetaDesc,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default function AuthErrorPage({
  searchParams,
}: PageProps<"/auth/error">) {
  return (
    <Suspense fallback={null}>
      <AuthErrorContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AuthErrorContent({
  searchParams,
}: Pick<PageProps<"/auth/error">, "searchParams">) {
  const params = await searchParams;
  const reset = params.reason === "reset";
  const { dict } = await getRequestI18n();
  return (
    <AuthShell
      title={reset ? dict.extra.resetLinkExpiredTitle : dict.extra.linkExpiredTitle}
      description={reset ? dict.extra.resetLinkExpiredDesc : dict.extra.linkExpiredDesc}
      footer={
        <>
          {dict.extra.needAccount}{" "}
          <Link href="/sign-up" prefetch={true} {...stylex.props(styles.underline)}>
            {dict.extra.createOne}
          </Link>
        </>
      }
    >
      <Alert>
        <AlertDescription>
          {reset ? dict.extra.resetLinkExpiredAlert : dict.extra.linkExpiredAlert}
        </AlertDescription>
      </Alert>
      <Link
        href={reset ? "/forgot-password" : "/sign-in"}
        prefetch={true}
        {...stylex.props(styles.action)}
      >
        {reset ? dict.extra.requestReset : dict.extra.errAuthHome}
      </Link>
    </AuthShell>
  );
}
