"use client";

import { Moon, Sun } from "@/components/icons";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";
import { useRef, useSyncExternalStore, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/provider";
import * as stylex from "@stylexjs/stylex";

const styles = stylex.create({
  toggle: {
    position: "relative",
    overflow: "hidden",
  },
  icon: {
    display: "inline-flex",
  },
});

function useMounted() {
  return useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );
}

function applyThemeClass(next: "light" | "dark") {
  const root = document.documentElement;
  root.classList.toggle("dark", next === "dark");
  root.style.colorScheme = next;
}

function wipeOrigin(event: MouseEvent<HTMLButtonElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  const pointer = event.detail > 0;
  const x = pointer ? event.clientX : rect.left + rect.width / 2;
  const y = pointer ? event.clientY : rect.top + rect.height / 2;
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );
  return { x, y, radius };
}

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const reduce = useReducedMotion();
  const busy = useRef(false);
  const dark = mounted && resolvedTheme === "dark";

  async function toggle(event: MouseEvent<HTMLButtonElement>) {
    if (busy.current) return;

    const next = dark ? "light" : "dark";
    const root = document.documentElement;
    const commit = () => {
      applyThemeClass(next);
      flushSync(() => setTheme(next));
    };

    if (reduce || typeof document.startViewTransition !== "function") {
      if (!reduce) {
        root.classList.add("theme-shift");
        window.setTimeout(() => root.classList.remove("theme-shift"), 520);
      }
      commit();
      return;
    }

    const { x, y, radius } = wipeOrigin(event);
    busy.current = true;
    root.dataset.themeWipe = next;
    root.style.setProperty("--theme-x", `${x}px`);
    root.style.setProperty("--theme-y", `${y}px`);
    root.style.setProperty("--theme-r", `${Math.ceil(radius)}px`);

    try {
      await document.startViewTransition(commit).finished;
    } catch {
      commit();
    } finally {
      delete root.dataset.themeWipe;
      root.style.removeProperty("--theme-x");
      root.style.removeProperty("--theme-y");
      root.style.removeProperty("--theme-r");
      busy.current = false;
    }
  }

  const { dict } = useI18n();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={className}
      xstyle={styles.toggle}
      aria-label={dark ? dict.common.themeLight : dict.common.themeDark}
      onClick={toggle}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={dark ? "sun" : "moon"}
          {...stylex.props(styles.icon)}
          initial={reduce ? false : { rotate: dark ? -80 : 80, scale: 0.4, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={reduce ? undefined : { rotate: dark ? 80 : -80, scale: 0.4, opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        >
          {dark ? <Sun /> : <Moon />}
        </motion.span>
      </AnimatePresence>
    </Button>
  );
}
