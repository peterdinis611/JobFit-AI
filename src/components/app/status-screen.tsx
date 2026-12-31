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
  prefetchHome = true,
}: {
  code: string;
  title: string;
  description: string;
  digest?: string | null;
  action?: ReactNode;
  homeHref?: string;
  homeLabel?: string;
  showHomeLink?: boolean;
  prefetchHome?: boolean;
}) {
  return (
    <div className="miss-screen grid min-h-svh place-items-center px-4 py-10">
      <div className="miss-panel miss-card w-full max-w-lg p-6 md:p-8">
        <span className="miss-scan" aria-hidden />
        <div className="miss-rise">
          <BrandMark />
        </div>
        <p className="miss-code miss-stamp mt-8">{code}</p>
        <div className="miss-mark miss-rise miss-rise-2" aria-hidden>
          <span />
          <span />
          <span />
        </div>
        <h1 className="miss-rise miss-rise-3 mt-2 text-3xl font-semibold tracking-[-0.04em]">{title}</h1>
        <p className="miss-rise miss-rise-4 mt-3 text-sm leading-relaxed text-muted-foreground">{description}</p>
        {digest ? (
          <p className="miss-rise miss-rise-4 mt-3 text-xs text-muted-foreground">Reference {digest}</p>
        ) : null}
        <div className="miss-rise miss-rise-5 mt-6 flex flex-wrap gap-3">
          {action}
          {showHomeLink ? (
            <Link
              href={homeHref}
              prefetch={prefetchHome}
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
