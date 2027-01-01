"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useHotkey, useHotkeys } from "@tanstack/react-hotkeys";
import * as stylex from "@stylexjs/stylex";
import { useNavIntent } from "@/components/app/nav-intent";
import { Kbd } from "@/components/ui/kbd";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { appNavRoutes } from "@/lib/app-routes";
import { useI18n } from "@/lib/i18n/provider";
import { color, radius } from "@/styles/tokens.stylex";

const styles = stylex.create({
  sheet: {
    width: "100%",
    maxWidth: {
      default: "none",
      "@media (min-width: 640px)": "28rem",
    },
  },
  list: {
    display: "grid",
    gap: "0.5rem",
    paddingInline: "1rem",
    paddingBottom: "1.5rem",
  },
  item: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "1rem",
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    paddingInline: "0.75rem",
    paddingBlock: "0.5rem",
    fontSize: "0.875rem",
  },
});

export function AppHotkeys() {
  const { dict } = useI18n();
  const shortcuts = [
    { keys: "G then D", action: dict.shortcuts.openDashboard },
    { keys: "G then P", action: dict.shortcuts.openPipeline },
    { keys: "G then R", action: dict.shortcuts.openResume },
    { keys: "G then A", action: dict.shortcuts.openAnalyses },
    { keys: "G then S", action: dict.shortcuts.openSettings },
    { keys: "Mod+K", action: dict.shortcuts.search },
    { keys: "/", action: dict.shortcuts.search },
    { keys: "1–4", action: dict.shortcuts.filter },
    { keys: "[ ]", action: dict.shortcuts.page },
    { keys: "?", action: dict.shortcuts.list },
    { keys: "Escape", action: dict.shortcuts.clear },
  ];
  const router = useRouter();
  const pathname = usePathname();
  const { begin } = useNavIntent();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    for (const route of appNavRoutes) {
      router.prefetch(route.href, { kind: "full" });
    }
  }, [router]);

  function go(href: string) {
    begin(href);
    router.push(href);
  }

  useHotkeys([
    {
      hotkey: ["G", "D"],
      callback: () => go("/dashboard"),
      options: { timeout: 1200 },
    },
    {
      hotkey: ["G", "P"],
      callback: () => go("/pipeline"),
      options: { timeout: 1200 },
    },
    {
      hotkey: ["G", "R"],
      callback: () => go("/resume"),
      options: { timeout: 1200 },
    },
    {
      hotkey: ["G", "A"],
      callback: () => go("/analyses"),
      options: { timeout: 1200 },
    },
    {
      hotkey: ["G", "S"],
      callback: () => go("/settings"),
      options: { timeout: 1200 },
    },
    {
      hotkey: "Mod+K",
      callback: () => go("/analyses"),
      options: { enabled: pathname !== "/analyses" },
    },
  ]);

  useHotkey("?", () => setOpen((current) => !current));

  useEffect(() => {
    function onOpen() {
      setOpen(true);
    }
    window.addEventListener("jobfit:shortcuts", onOpen);
    return () => window.removeEventListener("jobfit:shortcuts", onOpen);
  }, []);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right" xstyle={styles.sheet}>
        <SheetHeader>
          <SheetTitle>{dict.shortcuts.title}</SheetTitle>
          <SheetDescription>
            {dict.extra.ignoreTyping}
          </SheetDescription>
        </SheetHeader>
        <ul {...stylex.props(styles.list)}>
          {shortcuts.map((item) => (
            <li key={item.keys} {...stylex.props(styles.item)}>
              <span>{item.action}</span>
              <Kbd>{item.keys}</Kbd>
            </li>
          ))}
        </ul>
      </SheetContent>
    </Sheet>
  );
}
