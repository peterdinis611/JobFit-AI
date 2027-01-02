"use client";

import { createElement, type ReactNode } from "react";
import { sileo, type SileoOptions } from "sileo";
import { Check, Info, Loader2Icon, X } from "@/components/icons";
import { currentDictionary } from "@/lib/i18n/provider";

const QUEUE_KEY = "jobfit.toast";

type ToastKind = "success" | "error" | "info";

type QueuedToast = {
  kind: ToastKind;
  title: string;
  description?: string;
};

type ToastShowOptions = SileoOptions & {
  id?: string;
};

function readQueuedToast(): QueuedToast | null {
  if (typeof sessionStorage === "undefined") return null;
  const raw = sessionStorage.getItem(QUEUE_KEY);
  if (!raw) return null;
  sessionStorage.removeItem(QUEUE_KEY);
  try {
    const parsed = JSON.parse(raw) as Partial<QueuedToast>;
    if ((parsed.kind === "success" || parsed.kind === "error" || parsed.kind === "info") && typeof parsed.title === "string" && parsed.title) {
      return {
        kind: parsed.kind,
        title: parsed.title,
        description: typeof parsed.description === "string" ? parsed.description : undefined,
      };
    }
  } catch {
    return null;
  }
  return null;
}

function toastId(kind: string) {
  return `${kind}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function toastIcon(kind: ToastKind | "loading"): ReactNode {
  if (kind === "success") return createElement(Check, { size: 16, "aria-hidden": true });
  if (kind === "error") return createElement(X, { size: 16, "aria-hidden": true });
  if (kind === "info") return createElement(Info, { size: 16, "aria-hidden": true });
  return createElement(
    "span",
    { "data-sileo-icon": "spin", "aria-hidden": true },
    createElement(Loader2Icon, { size: 16, "aria-hidden": true }),
  );
}

function toastDetail(kind: ToastKind | "loading", description?: string) {
  const copy = currentDictionary().toast;
  const kicker =
    kind === "success"
      ? copy.done
      : kind === "error"
        ? copy.retry
        : kind === "info"
          ? copy.note
          : copy.working;
  const body =
    description ||
    (kind === "success"
      ? copy.successDetail
      : kind === "error"
        ? copy.errorDetail
        : kind === "info"
          ? copy.infoDetail
          : undefined);
  if (!body) return undefined;
  return createElement(
    "span",
    { className: "toast-detail" },
    createElement("span", { className: "toast-kicker" }, kicker),
    createElement("span", { className: "toast-copy" }, body),
  );
}

function showToast(kind: ToastKind | "loading", options: ToastShowOptions) {
  const id = options.id ?? toastId(kind);
  const payload: ToastShowOptions = {
    ...options,
    id,
    icon: options.icon === undefined ? toastIcon(kind) : options.icon,
    description:
      options.description === undefined
        ? toastDetail(kind, undefined)
        : typeof options.description === "string"
          ? toastDetail(kind, options.description)
          : options.description,
  };
  if (kind !== "loading") {
    payload.button = {
      title: currentDictionary().toast.dismiss,
      onClick: () => sileo.dismiss(id),
    };
  }
  if (kind === "success") return sileo.success(payload);
  if (kind === "error") return sileo.error(payload);
  if (kind === "info") return sileo.info(payload);
  return sileo.show({ ...payload, type: "loading" });
}

export const toast = {
  success(title: string, description?: string) {
    return showToast("success", { id: toastId("success"), title, description });
  },
  error(title: string, description?: string) {
    return showToast("error", { id: toastId("error"), title, description });
  },
  info(title: string, description?: string) {
    return showToast("info", { id: toastId("info"), title, description });
  },
  loading(title: string, description?: string, id?: string) {
    return showToast("loading", {
      id: id ?? toastId("loading"),
      title,
      description,
      duration: 120_000,
    });
  },
  dismiss(id: string) {
    sileo.dismiss(id);
  },
};

export function queueToast(kind: ToastKind, title: string, description?: string) {
  if (typeof sessionStorage === "undefined" || !title) return;
  sessionStorage.setItem(QUEUE_KEY, JSON.stringify({ kind, title, description }));
}

export function clearQueuedToast() {
  if (typeof sessionStorage === "undefined") return;
  sessionStorage.removeItem(QUEUE_KEY);
}

export function consumeQueuedToast() {
  const queued = readQueuedToast();
  if (!queued) return;
  toast[queued.kind](queued.title, queued.description);
}
