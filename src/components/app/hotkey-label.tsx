"use client";

import { useSyncExternalStore } from "react";
import { useFormatForDisplay } from "@tanstack/react-hotkeys";
import { Kbd } from "@/components/ui/kbd";
import { useI18n } from "@/lib/i18n/provider";

type FormatHotkey = Parameters<ReturnType<typeof useFormatForDisplay>>[0];

function asLabel(
  value: ReturnType<ReturnType<typeof useFormatForDisplay>>,
  fallback: string,
) {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.flat().join(" ");
  return fallback;
}

function subscribe() {
  return () => {};
}

export function HotkeyLabel({ hotkey }: { hotkey: FormatHotkey }) {
  const { dict } = useI18n();
  const formatForDisplay = useFormatForDisplay();
  const fallback = typeof hotkey === "string" ? hotkey : dict.common.shortcut;
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const label = mounted ? asLabel(formatForDisplay(hotkey), fallback) : fallback;

  return <Kbd>{label}</Kbd>;
}
