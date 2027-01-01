"use client";

import { sileo } from "sileo";

const QUEUE_KEY = "jobfit.toast";

type ToastKind = "success" | "error" | "info";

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
    if ((parsed.kind === "success" || parsed.kind === "error" || parsed.kind === "info") && typeof parsed.title === "string" && parsed.title) {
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
  info(title: string, description?: string) {
    return sileo.info({ title, description });
  },
  loading(title: string, description?: string, id?: string) {
    return sileo.show({
      id,
      title,
      description,
      type: "loading",
      duration: 120_000,
    });
  },
  dismiss(id: string) {
    sileo.dismiss(id);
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
  if (queued.kind === "info") {
    toast.info(queued.title);
    return;
  }
  toast[queued.kind](queued.title);
}
