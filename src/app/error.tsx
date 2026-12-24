"use client";

import { RouteError } from "@/components/app/route-error";

export default function ErrorPage({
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
      title="Something went wrong"
      description="The page could not load. Try again. If it keeps failing, wait a moment and reload."
    />
  );
}
