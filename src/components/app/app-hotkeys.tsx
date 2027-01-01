"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useHotkey, useHotkeys } from "@tanstack/react-hotkeys";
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
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Keyboard shortcuts</SheetTitle>
          <SheetDescription>
            Sequences ignore typing in fields. Press <HotkeyLabel hotkey="?" /> again to close.
          </SheetDescription>
        </SheetHeader>
        <ul className="grid gap-2 px-4 pb-6">
          {shortcuts.map((item) => (
            <li
              key={item.keys}
              className="flex items-center justify-between gap-4 rounded-xl border border-border px-3 py-2 text-sm"
            >
              <span>{item.action}</span>
              <Kbd>{item.keys}</Kbd>
            </li>
          ))}
        </ul>
      </SheetContent>
    </Sheet>
  );
}
