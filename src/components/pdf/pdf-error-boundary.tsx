"use client";

import { useTransition } from "react";
import { catchError, type ErrorInfo } from "next/error";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

function PdfErrorFallback(
  { title }: { title: string },
  { retry }: ErrorInfo,
) {
  const [pending, startTransition] = useTransition();

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card">
      <header className="border-b border-border px-5 py-4">
        <h2 className="text-base font-semibold tracking-[-0.03em]">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          The PDF viewer could not open this file.
        </p>
      </header>
      <div className="grid gap-3 px-5 py-6">
        <p className="text-sm text-muted-foreground">
          Try again, or download the file and open it outside the workspace.
        </p>
        <Button
          type="button"
          className="h-10 w-fit"
          disabled={pending}
          onClick={() => startTransition(() => retry())}
        >
          {pending ? <Spinner /> : null}
          {pending ? "Reloading viewer…" : "Reload viewer"}
        </Button>
      </div>
    </section>
  );
}

export const PdfErrorBoundary = catchError(PdfErrorFallback);
