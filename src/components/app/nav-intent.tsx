"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { usePathname } from "next/navigation";
import { isWorkspacePendingHref } from "@/lib/app-routes";

type NavIntentValue = {
  pending: string | null;
  shownPath: string;
  begin: (href: string) => void;
};

const NavIntentContext = createContext<NavIntentValue | null>(null);

function pathOnly(href: string) {
  return href.split("?")[0] ?? href;
}

export function NavIntentProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [pending, setPending] = useState<string | null>(null);
  const [origin, setOrigin] = useState<string | null>(null);
  const activePending =
    pending &&
    pending !== pathname &&
    (pathname === origin || isWorkspacePendingHref(pathname))
      ? pending
      : null;

  const begin = useCallback(
    (href: string) => {
      const next = pathOnly(href);
      if (!isWorkspacePendingHref(next) || next === pathname) return;
      flushSync(() => {
        setOrigin(pathname);
        setPending(next);
      });
    },
    [pathname],
  );

  useEffect(() => {
    function onPopState() {
      setPending(null);
      setOrigin(null);
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (!activePending) return;
    const timer = window.setTimeout(() => {
      setPending(null);
      setOrigin(null);
    }, 10_000);
    return () => window.clearTimeout(timer);
  }, [activePending]);

  useEffect(() => {
    function hrefFromEvent(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return null;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
      const target = event.target;
      if (!(target instanceof Element)) return null;
      const anchor = target.closest("a");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return null;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("http") || href.startsWith("#")) return null;
      return href;
    }

    function onPointerDown(event: PointerEvent) {
      const href = hrefFromEvent(event);
      if (href) begin(href);
    }

    function onClick(event: MouseEvent) {
      const href = hrefFromEvent(event);
      if (href) begin(href);
    }

    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("click", onClick, true);
    };
  }, [begin]);

  const value = useMemo(
    () => ({
      pending: activePending,
      shownPath: activePending ?? pathname,
      begin,
    }),
    [activePending, begin, pathname],
  );

  return <NavIntentContext.Provider value={value}>{children}</NavIntentContext.Provider>;
}

export function useNavIntent() {
  const value = useContext(NavIntentContext);
  if (!value) {
    throw new Error("useNavIntent must be used within NavIntentProvider");
  }
  return value;
}

export function useOptionalNavIntent() {
  return useContext(NavIntentContext);
}
