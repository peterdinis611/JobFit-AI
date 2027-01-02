"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/brand/brand-mark";
import { StatusWait } from "@/components/app/retry-wait";
import { fill } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/provider";
import { sx } from "@/lib/sx";
import { styles } from "@/styles/components/app/status-screen.stylex";

export function StatusScreen({
  code,
  title,
  description,
  digest,
  action,
  homeHref = "/",
  homeLabel,
  showHomeLink = true,
  prefetchHome = true,
  waitSeconds = 0,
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
  waitSeconds?: number;
}) {
  const { dict } = useI18n();
  return (
    <div {...sx("miss-screen", styles.screen)}>
      <div {...sx("miss-panel miss-card miss-stage", styles.panel)}>
        <span className="miss-scan" aria-hidden />
        <div className="miss-stage-top miss-rise">
          <BrandMark />
          <p className="miss-code miss-stamp">
            <span className="miss-digit" style={{ animationDelay: "70ms" }}>
              {code[0]}
            </span>
            <span className="miss-digit" style={{ animationDelay: "150ms" }}>
              {code[1]}
            </span>
            <span className="miss-digit" style={{ animationDelay: "230ms" }}>
              {code[2]}
            </span>
          </p>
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
            <p className="miss-digest miss-rise miss-rise-4">{fill(dict.extra.reference, { digest })}</p>
          ) : null}
        </div>
        {waitSeconds > 0 ? <StatusWait seconds={waitSeconds} /> : null}
        <div className="miss-stage-actions miss-rise miss-rise-5">
          {action}
          {showHomeLink ? (
            <Link
              href={homeHref}
              prefetch={prefetchHome}
              className="miss-home-link"
            >
              {homeLabel ?? dict.common.backHome}
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}
