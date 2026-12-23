"use client";

import { useEffect } from "react";
import { StatusScreen } from "@/components/app/status-screen";

export default function ErrorPage({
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
      title="Something went wrong"
      description="The page could not load. Try again. If it keeps failing, wait a moment and reload."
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
