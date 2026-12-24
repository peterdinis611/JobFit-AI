"use client";

import { RouteError } from "@/components/app/route-error";

export default function MarketingError({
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
      title="The home page could not load"
      description="jobfitAI hit a temporary problem. Try again, or open sign in if you already have a workspace."
      homeHref="/sign-in"
      homeLabel="Open sign in"
    />
  );
}
