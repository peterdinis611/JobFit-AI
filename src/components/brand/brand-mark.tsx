"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import * as stylex from "@stylexjs/stylex";
import { useOptionalNavIntent } from "@/components/app/nav-intent";
import { sx, type XStyle } from "@/lib/sx";
import { styles } from "@/styles/components/brand/brand-mark.stylex";

export function BrandMark({
  href = "/",
  className,
  xstyle,
  tone = "app",
}: {
  href?: string;
  className?: string;
  xstyle?: XStyle;
  tone?: "app" | "landing" | "inverse";
}) {
  const inverse = tone === "inverse";
  const intent = useOptionalNavIntent();

  function onNavigate() {
    intent?.begin(href);
  }

  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.button === 0 &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey
    ) {
      intent?.begin(href);
    }
  }

  return (
    <Link
      href={href}
      prefetch={true}
      onClick={onClick}
      onNavigate={onNavigate}
      {...sx(className, styles.mark, inverse ? styles.inverse : styles.app, xstyle)}
    >
      <span {...stylex.props(styles.badge, inverse ? styles.badgeInverse : styles.badgeApp)}>
        jf
      </span>
      <span className="brand-wordmark">jobfitAI</span>
    </Link>
  );
}
