"use client";

import { NotFoundPanel } from "@/components/app/not-found-panel";
import { useI18n } from "@/lib/i18n/provider";

export default function CompareNotFound() {
  const { dict } = useI18n();
  return (
    <NotFoundPanel
      title={dict.extra.compareMissingTitle}
      description={dict.extra.compareMissingCopy}
      primaryHref="/analyses"
      primaryLabel={dict.dashboard.history}
      secondaryHref="/analyses/compare"
      secondaryLabel={dict.nav.compareTitle}
    />
  );
}
