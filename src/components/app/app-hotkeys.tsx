"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useHotkey, useHotkeys } from "@tanstack/react-hotkeys";
import * as stylex from "@stylexjs/stylex";
import { HotkeyLabel } from "@/components/app/hotkey-label";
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
import { color, radius } from "@/styles/tokens.stylex";

const shortcuts = [
  { keys: "G then D", action: "Open dashboard" },
  { keys: "G then P", action: "Open pipeline" },
  { keys: "G then R", action: "Open resume" },
  { keys: "G then A", action: "Open analyses" },
  { keys: "G then S", action: "Open settings" },
  { keys: "Mod+K", action: "Search analyses" },
  { keys: "/", action: "Search analyses" },
  { keys: "1–4", action: "Filter analyses by verdict" },
  { keys: "[ ]", action: "Previous or next analyses page" },
  { keys: "?", action: "Show this shortcut list" },
  { keys: "Escape", action: "Clear analysis filters" },
];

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
          <SheetTitle>Keyboard shortcuts</SheetTitle>
          <SheetDescription>
            Sequences ignore typing in fields. Press <HotkeyLabel hotkey="?" /> again to close.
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
