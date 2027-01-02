"use client";

import { ArrowUp } from "@/components/icons";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/provider";
import { styles } from "@/styles/components/app/scroll-to-top.stylex";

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
  const { dict } = useI18n();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    void pathname;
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
