"use client";

import { NotFoundPanel } from "@/components/app/not-found-panel";
import { useI18n } from "@/lib/i18n/provider";

export default function AppNotFound() {
  const { dict } = useI18n();
  return (
    <NotFoundPanel
      title={dict.extra.workspaceMissing}
      description={dict.extra.workspaceMissingCopy}
      primaryHref="/analyses"
      primaryLabel={dict.dashboard.history}
      secondaryHref="/dashboard"
      secondaryLabel={dict.nav.dashboardTitle}
    />
  );
}
