"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { useOptionalNavIntent } from "@/components/app/nav-intent";
import { cn } from "cn";

export function BrandMark({
  href = "/",
  className,
  tone = "app",
}: {
  href?: string;
  className?: string;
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
      className={cn(
        "flex items-center gap-2.5 font-semibold tracking-[-0.04em] no-underline focus-visible:ring-3 focus-visible:outline-none",
        inverse
          ? "text-white focus-visible:ring-white/40"
          : "text-primary focus-visible:ring-primary/40",
        className,
      )}
    >
      <span
        className={cn(
          "grid size-8 place-items-center rounded-xl text-[12px] font-semibold",
          inverse ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground",
        )}
      >
        jf
      </span>
      <span className="group-data-[collapsible=icon]:hidden">jobfitAI</span>
    </Link>
  );
}
