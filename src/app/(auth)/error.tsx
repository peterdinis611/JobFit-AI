"use client";

import { RouteError } from "@/components/app/route-error";

export default function AuthError({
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
      title="Sign-in could not load"
      description="The account page failed to open. Try again, or go back home and start over."
      homeHref="/sign-in"
      homeLabel="Back to sign in"
    />
  );
}
