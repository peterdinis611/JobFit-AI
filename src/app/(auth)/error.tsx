"use client";

import { useEffect } from "react";
import { StatusScreen } from "@/components/app/status-screen";

export default function AuthError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusScreen
      code="500"
      title="Sign-in could not load"
      description="The account page failed to open. Try again, or go back home and start over."
      action={
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          Try again
        </button>
      }
    />
  );
}
