import type { ReactNode } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/brand/brand-mark";

export function StatusScreen({
  code,
  title,
  description,
  digest,
  action,
  homeHref = "/",
  homeLabel = "Back to home",
  showHomeLink = true,
}: {
  code: string;
  title: string;
  description: string;
  digest?: string | null;
  action?: ReactNode;
  homeHref?: string;
  homeLabel?: string;
  showHomeLink?: boolean;
}) {
  return (
    <div className="grid min-h-svh place-items-center bg-background px-4 py-10">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 md:p-8">
        <BrandMark />
        <p className="mt-8 text-sm text-muted-foreground">{code}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em]">{title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{description}</p>
        {digest ? (
          <p className="mt-3 text-xs text-muted-foreground">Reference {digest}</p>
        ) : null}
        <div className="mt-6 flex flex-wrap gap-3">
          {action}
          {showHomeLink ? (
            <Link
              href={homeHref}
              prefetch={true}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-border px-4 text-sm font-medium"
            >
              {homeLabel}
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}
