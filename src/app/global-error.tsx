"use client";

import { useEffect } from "react";
import "./globals.css";

export default function GlobalError({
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
    <html lang="en">
      <body className="min-h-full bg-background font-sans text-foreground antialiased">
        <title>Something went wrong · jobfitAI</title>
        <div className="grid min-h-svh place-items-center px-4 py-10">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 md:p-8">
            <p className="text-sm text-muted-foreground">500</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em]">jobfitAI could not start</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Reload the page. If the problem continues, try again in a moment.
            </p>
            <button
              type="button"
              onClick={() => retry()}
              className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground"
            >
              Try again
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
