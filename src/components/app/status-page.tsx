import type { Metadata } from "next";
import Link from "next/link";
import { ReloadButton } from "@/components/app/reload-button";
import { StatusScreen } from "@/components/app/status-screen";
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

export function StatusPage({ code }: { code: StatusPageCode }) {
  const page: StatusPageCopy = statusPages[code];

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
          <Link
            href={page.primaryHref}
            className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground"
          >
            {page.primaryLabel}
          </Link>
        </>
      }
    />
  );
}
