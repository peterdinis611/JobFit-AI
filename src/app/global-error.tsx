"use client";

import { useEffect, useTransition } from "react";
import "./globals.css";

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const digest =
    error && typeof error === "object" && "digest" in error
      ? String((error as { digest?: unknown }).digest ?? "")
      : "";

  useEffect(() => {
    console.error(error);
  }, [error]);

  useEffect(() => {
    const stored = window.localStorage.getItem("theme");
    const dark =
      stored === "dark" ||
      (stored !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
  }, []);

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
            {digest ? (
              <p className="mt-3 text-xs text-muted-foreground">Reference {digest}</p>
            ) : null}
            <button
              type="button"
              disabled={pending}
              onClick={() => startTransition(() => retry())}
              className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50"
            >
              {pending ? "Trying again…" : "Try again"}
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
