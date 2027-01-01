"use client";

import { NotFoundPanel } from "@/components/app/not-found-panel";
import { useI18n } from "@/lib/i18n/provider";

export default function AnalysisNotFound() {
  const { dict } = useI18n();
  return (
    <NotFoundPanel
      title={dict.extra.openingMissing}
      description={dict.extra.openingMissingCopy}
      primaryHref="/analyses"
      primaryLabel={dict.dashboard.history}
      secondaryHref="/dashboard"
      secondaryLabel={dict.nav.dashboardTitle}
    />
  );
}
