import type { ReactNode } from "react";
import Link from "next/link";
import * as stylex from "@stylexjs/stylex";
import { BrandMark } from "@/components/brand/brand-mark";
import { sx } from "@/lib/sx";

const styles = stylex.create({
  screen: {
    display: "grid",
    minHeight: "100svh",
    placeItems: "center",
    paddingInline: "1rem",
    paddingBlock: "2.5rem",
  },
  panel: {
    width: "100%",
    maxWidth: "36rem",
  },
});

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
    <div {...sx("miss-screen", styles.screen)}>
      <div {...sx("miss-panel miss-card miss-stage", styles.panel)}>
        <span className="miss-scan" aria-hidden />
        <div className="miss-stage-top miss-rise">
          <BrandMark />
          <p className="miss-code miss-stamp">{code}</p>
        </div>
        <div className="miss-stage-body">
          <div className="miss-mark miss-rise miss-rise-2" aria-hidden>
            <span />
            <span />
            <span />
          </div>
          <h1 className="miss-rise miss-rise-3">{title}</h1>
          <p className="miss-rise miss-rise-4">{description}</p>
          {digest ? (
            <p className="miss-digest miss-rise miss-rise-4">Reference {digest}</p>
          ) : null}
        </div>
        <div className="miss-stage-actions miss-rise miss-rise-5">
          {action}
          {showHomeLink ? (
            <Link
              href={homeHref}
              prefetch={prefetchHome}
              className="miss-home-link"
            >
              {homeLabel}
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}
