"use client";

import { RouteError } from "@/components/app/route-error";

export default function OnboardingError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <RouteError
      error={error}
      retry={retry}
      title="Onboarding could not load"
      description="The resume or first opening did not arrive. Try again. Your saved work stays in place."
      homeHref="/dashboard"
      homeLabel="Skip to dashboard"
    />
  );
}
