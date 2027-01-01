"use client";

import { useEffect, useRef } from "react";
import { fill } from "@/lib/i18n/config";
import { navTitle } from "@/lib/i18n/labels";
import { useI18n } from "@/lib/i18n/provider";
import { toast } from "@/lib/toast";
import { useNavIntent } from "@/components/app/nav-intent";
import type { Dictionary } from "@/lib/i18n/dictionary";

function loadingCopy(href: string, dict: Dictionary) {
  const title = navTitle(dict, href);
  if (href.startsWith("/analyses/") && href !== "/analyses/compare") {
    return {
      title: dict.loading.comparison,
      detail: dict.loading.comparisonDetail,
    };
  }
  if (href === "/analyses/compare") {
    return {
      title: dict.loading.compareOpen,
      detail: dict.loading.compareDetail,
    };
  }
  return {
    title: fill(dict.loading.viewOpen, { name: title }),
    detail: dict.loading.viewDetail,
  };
}

export function NavigationFeedback() {
  const { dict } = useI18n();
  const { pending } = useNavIntent();
  const toastId = useRef<string | null>(null);

  useEffect(() => {
    function clearToast() {
      if (!toastId.current) return;
      toast.dismiss(toastId.current);
      toastId.current = null;
    }

    if (!pending) {
      clearToast();
      return;
    }

    const copy = loadingCopy(pending, dict);
    const show = window.setTimeout(() => {
      clearToast();
      toastId.current = toast.loading(copy.title, copy.detail, "nav-loading");
    }, 180);
    const slow = window.setTimeout(() => {
      clearToast();
      toastId.current = toast.loading(
        fill(dict.loading.still, { name: navTitle(dict, pending) }),
        dict.loading.slow,
        "nav-loading",
      );
    }, 3200);

    return () => {
      window.clearTimeout(show);
      window.clearTimeout(slow);
      clearToast();
    };
  }, [pending, dict]);

  return null;
}
