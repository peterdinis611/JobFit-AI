"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AppError({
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
    <div className="grid gap-4 rounded-2xl border border-border bg-card p-6">
      <p className="text-sm text-muted-foreground">Could not load this view</p>
      <h1 className="text-2xl font-semibold tracking-[-0.04em]">The workspace hit a snag</h1>
      <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
        A request timed out or the data did not arrive. Try again. Your saved resume and analyses stay in place.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button type="button" className="h-10" onClick={() => retry()}>
          Try again
        </Button>
        <Button asChild variant="outline" className="h-10">
          <Link href="/dashboard" prefetch={true}>
            Back to dashboard
          </Link>
        </Button>
      </div>
    </div>
  );
}
