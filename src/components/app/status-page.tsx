import type { Metadata } from "next";
import Link from "next/link";
import * as stylex from "@stylexjs/stylex";
import { ReloadButton } from "@/components/app/reload-button";
import { StatusScreen } from "@/components/app/status-screen";
import { Button } from "@/components/ui/button";
import { safeAuthNext, signInHref } from "@/lib/auth-email";
import { safeRetryPath } from "@/lib/http-status";
import { getRequestI18n } from "@/lib/i18n/get-locale";
import { statusPages, type StatusPageCode, type StatusPageCopy } from "@/lib/status-pages";

const styles = stylex.create({
  action: {
    height: "2.75rem",
  },
});

export async function generateStatusMetadata(
  code: StatusPageCode,
): Promise<Metadata> {
  const { dict } = await getRequestI18n();
  const copy = dict.status.pages[code];
  return {
    title: copy.title,
    description: copy.description,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export async function StatusPage({
  code,
  nextPath,
  waitSeconds = 0,
}: {
  code: StatusPageCode;
  nextPath?: string | null;
  waitSeconds?: number;
}) {
  const { dict } = await getRequestI18n();
  const page: StatusPageCopy = statusPages[code];
  const copy = dict.status.pages[code];
  const retryHref = code === "429" ? safeRetryPath(nextPath, "/") : undefined;
  const primaryHref =
    code === "401"
      ? signInHref(safeAuthNext(nextPath, ""))
      : code === "429"
        ? retryHref ?? "/"
        : page.primaryHref;
  const prefetchLinks = code !== "429";

  return (
    <StatusScreen
      code={page.code}
      title={copy.title}
      description={copy.description}
      homeHref="/"
      homeLabel={dict.common.backHome}
      showHomeLink={!page.retry}
      prefetchHome={prefetchLinks}
      waitSeconds={code === "429" ? waitSeconds : 0}
      action={
        <>
          {page.retry ? <ReloadButton href={retryHref} waitSeconds={code === "429" ? waitSeconds : 0} /> : null}
          <Button asChild variant={page.retry ? "outline" : "default"} xstyle={styles.action}>
            <Link href={primaryHref} prefetch={prefetchLinks}>{copy.primaryLabel}</Link>
          </Button>
        </>
      }
    />
  );
}
