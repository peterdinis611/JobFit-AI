"use client";

import { ArrowUp } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const SHOW_AFTER = 320;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function focusPageStart() {
  const target =
    document.getElementById("content") ??
    document.querySelector("main") ??
    document.querySelector("h1");
  if (!(target instanceof HTMLElement)) return;
  if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
  target.focus({ preventScroll: true });
}

export function ScrollToTop() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > SHOW_AFTER);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [pathname]);

  function goTop() {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
    focusPageStart();
  }

  if (!visible) return null;

  return (
    <Button
      type="button"
      variant="outline"
      size="icon-lg"
      aria-label="Scroll to top"
      onClick={goTop}
      className="fixed right-4 bottom-4 z-40 size-11 rounded-full border-border bg-card/95 text-foreground shadow-[0_12px_28px_color-mix(in_srgb,var(--foreground)_14%,transparent)] backdrop-blur-md hover:border-primary hover:bg-primary hover:text-primary-foreground md:right-6 md:bottom-6"
    >
      <ArrowUp />
    </Button>
  );
}
