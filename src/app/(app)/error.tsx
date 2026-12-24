"use client";

import { RouteError } from "@/components/app/route-error";

export default function AppError({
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
      title="The workspace hit a snag"
      description="A request timed out or the data did not arrive. Try again. Your saved resume and analyses stay in place."
      homeHref="/dashboard"
      homeLabel="Back to dashboard"
    />
  );
}
