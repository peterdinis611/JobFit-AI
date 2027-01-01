"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import * as stylex from "@stylexjs/stylex";
import { useOptionalNavIntent } from "@/components/app/nav-intent";
import { color } from "@/styles/tokens.stylex";
import { sx, type XStyle } from "@/lib/sx";

const styles = stylex.create({
  mark: {
    display: "flex",
    alignItems: "center",
    gap: "0.625rem",
    fontWeight: 600,
    letterSpacing: "-0.04em",
    textDecoration: "none",
    outline: "none",
  },
  app: {
    color: color.primary,
  },
  inverse: {
    color: "#fff",
  },
  badge: {
    display: "grid",
    width: "2rem",
    height: "2rem",
    placeItems: "center",
    borderRadius: "0.75rem",
    fontSize: 12,
    fontWeight: 600,
  },
  badgeApp: {
    backgroundColor: color.primary,
    color: color.primaryForeground,
  },
  badgeInverse: {
    backgroundColor: color.primaryForeground,
    color: color.primary,
  },
});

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
