"use client";

import { RouteError } from "@/components/app/route-error";

export default function AnalysesError({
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
      layout="panel"
      title="This analysis view failed"
      description="The opening or comparison did not load. Try again, or return to the history."
      homeHref="/analyses"
      homeLabel="Back to history"
    />
  );
}
