"use client";

import { useEffect, useState } from "react";
import { ProgressStatus } from "@/components/app/progress-status";
import { useNavIntent } from "@/components/app/nav-intent";
import { fill } from "@/lib/i18n/config";
import { navTitle } from "@/lib/i18n/labels";
import { useI18n } from "@/lib/i18n/provider";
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
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    setSlow(false);
    if (!pending) return;
    const timer = window.setTimeout(() => setSlow(true), 3200);
    return () => window.clearTimeout(timer);
  }, [pending]);

  if (!pending) return null;

  const copy = loadingCopy(pending, dict);
  return (
    <ProgressStatus
      compact
      title={slow ? fill(dict.loading.still, { name: navTitle(dict, pending) }) : copy.title}
      detail={slow ? dict.loading.slow : copy.detail}
    />
  );
}
