"use client";

import { RouteError } from "@/components/app/route-error";
import { useI18n } from "@/lib/i18n/provider";

export default function OnboardingError({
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
      title={dict.extra.errOnboardTitle}
      description={dict.extra.errOnboardCopy}
      homeHref="/dashboard"
      homeLabel={dict.extra.skipDashboard}
    />
  );
}
