import type { Metadata } from "next";
import Link from "next/link";
import * as stylex from "@stylexjs/stylex";
import { ReloadButton } from "@/components/app/reload-button";
import { StatusScreen } from "@/components/app/status-screen";
import { Button } from "@/components/ui/button";
import { safeAuthNext, signInHref } from "@/lib/auth-email";
import { safeRetryPath } from "@/lib/http-status";
import { statusPages, type StatusPageCode, type StatusPageCopy } from "@/lib/status-pages";

const styles = stylex.create({
  action: {
    height: "2.75rem",
  },
});

export function statusMetadata(code: StatusPageCode): Metadata {
  const page: StatusPageCopy = statusPages[code];
  return {
    title: page.title,
    description: page.description,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export function StatusPage({
  code,
  nextPath,
  waitSeconds = 0,
}: {
  code: StatusPageCode;
  nextPath?: string | null;
  waitSeconds?: number;
}) {
  const page: StatusPageCopy = statusPages[code];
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
      title={page.title}
      description={page.description}
      homeHref="/"
      homeLabel="Back to home"
      showHomeLink={!page.retry}
      prefetchHome={prefetchLinks}
      waitSeconds={code === "429" ? waitSeconds : 0}
      action={
        <>
          {page.retry ? <ReloadButton href={retryHref} waitSeconds={code === "429" ? waitSeconds : 0} /> : null}
          <Button asChild variant={page.retry ? "outline" : "default"} xstyle={styles.action}>
            <Link href={primaryHref} prefetch={prefetchLinks}>{page.primaryLabel}</Link>
          </Button>
        </>
      }
    />
  );
}
