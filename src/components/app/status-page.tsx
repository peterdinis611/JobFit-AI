import type { Metadata } from "next";
import Link from "next/link";
import { ReloadButton } from "@/components/app/reload-button";
import { StatusScreen } from "@/components/app/status-screen";
import { Button } from "@/components/ui/button";
import { safeAuthNext, signInHref } from "@/lib/auth-email";
import { statusPages, type StatusPageCode, type StatusPageCopy } from "@/lib/status-pages";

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
}: {
  code: StatusPageCode;
  nextPath?: string | null;
}) {
  const page: StatusPageCopy = statusPages[code];
  const primaryHref =
    code === "401" ? signInHref(safeAuthNext(nextPath, "")) : page.primaryHref;

  return (
    <StatusScreen
      code={page.code}
      title={page.title}
      description={page.description}
      homeHref="/"
      homeLabel="Back to home"
      showHomeLink={!page.retry}
      action={
        <>
          {page.retry ? <ReloadButton /> : null}
          <Button asChild variant={page.retry ? "outline" : "default"} className="h-11">
            <Link href={primaryHref} prefetch={true}>{page.primaryLabel}</Link>
          </Button>
        </>
      }
    />
  );
}
