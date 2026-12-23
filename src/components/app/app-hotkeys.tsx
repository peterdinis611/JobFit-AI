"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useHotkey, useHotkeys } from "@tanstack/react-hotkeys";
import { HotkeyLabel } from "@/components/app/hotkey-label";
import { Kbd } from "@/components/ui/kbd";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

const shortcuts = [
  { keys: "G then D", action: "Open dashboard" },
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
  const [open, setOpen] = useState(false);

  useEffect(() => {
    for (const href of ["/dashboard", "/resume", "/analyses", "/settings"]) {
      router.prefetch(href, { kind: "full" });
    }
  }, [router]);

  useHotkeys([
    {
      hotkey: ["G", "D"],
      callback: () => router.push("/dashboard"),
      options: { timeout: 1200 },
    },
    {
      hotkey: ["G", "R"],
      callback: () => router.push("/resume"),
      options: { timeout: 1200 },
    },
    {
      hotkey: ["G", "A"],
      callback: () => router.push("/analyses"),
      options: { timeout: 1200 },
    },
    {
      hotkey: ["G", "S"],
      callback: () => router.push("/settings"),
      options: { timeout: 1200 },
    },
    {
      hotkey: "Mod+K",
      callback: () => router.push("/analyses"),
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
