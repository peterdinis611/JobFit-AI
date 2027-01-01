"use client";

import { ArrowUp } from "@/components/icons";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import * as stylex from "@stylexjs/stylex";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/provider";
import { color } from "@/styles/tokens.stylex";

const SHOW_AFTER = 320;

const styles = stylex.create({
  button: {
    position: "fixed",
    right: {
      default: "1rem",
      "@media (min-width: 768px)": "1.5rem",
    },
    bottom: {
      default: "1rem",
      "@media (min-width: 768px)": "1.5rem",
    },
    zIndex: 40,
    width: "2.75rem",
    height: "2.75rem",
    borderRadius: 9999,
    borderColor: {
      default: color.border,
      ":hover": color.primary,
    },
    backgroundColor: {
      default: "color-mix(in srgb, var(--card) 95%, transparent)",
      ":hover": color.primary,
    },
    color: {
      default: color.foreground,
      ":hover": color.primaryForeground,
    },
    boxShadow: "0 12px 28px color-mix(in srgb, var(--foreground) 14%, transparent)",
    backdropFilter: "blur(12px)",
  },
});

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
  const { dict } = useI18n();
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
      aria-label={dict.common.scrollTop}
      onClick={goTop}
      xstyle={styles.button}
    >
      <ArrowUp />
    </Button>
  );
}
