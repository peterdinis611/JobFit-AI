"use client";

import { RouteError } from "@/components/app/route-error";
import { useI18n } from "@/lib/i18n/provider";

export default function AppError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const { dict } = useI18n();
  return (
    <RouteError
      error={error}
      retry={retry}
      layout="panel"
      title={dict.extra.errWorkspaceTitle}
      description={dict.extra.errWorkspaceCopy}
      homeHref="/dashboard"
      homeLabel={dict.tourUi.backDashboard}
    />
  );
}
