"use client";

import { sileo } from "sileo";

const QUEUE_KEY = "jobfit.toast";

type ToastKind = "success" | "error";

type QueuedToast = {
  kind: ToastKind;
  title: string;
};

function readQueuedToast(): QueuedToast | null {
  if (typeof sessionStorage === "undefined") return null;
  const raw = sessionStorage.getItem(QUEUE_KEY);
  if (!raw) return null;
  sessionStorage.removeItem(QUEUE_KEY);
  try {
    const parsed = JSON.parse(raw) as Partial<QueuedToast>;
    if ((parsed.kind === "success" || parsed.kind === "error") && typeof parsed.title === "string" && parsed.title) {
      return { kind: parsed.kind, title: parsed.title };
    }
  } catch {
    return null;
  }
  return null;
}

export const toast = {
  success(title: string) {
    return sileo.success({ title });
  },
  error(title: string) {
    return sileo.error({ title });
  },
};

export function queueToast(kind: ToastKind, title: string) {
  if (typeof sessionStorage === "undefined" || !title) return;
  sessionStorage.setItem(QUEUE_KEY, JSON.stringify({ kind, title }));
}

export function clearQueuedToast() {
  if (typeof sessionStorage === "undefined") return;
  sessionStorage.removeItem(QUEUE_KEY);
}

export function consumeQueuedToast() {
  const queued = readQueuedToast();
  if (!queued) return;
  toast[queued.kind](queued.title);
}
