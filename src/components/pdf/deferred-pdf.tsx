"use client";

import { useState } from "react";
import { EmbeddedPdf } from "@/components/pdf/embedded-pdf";
import { Button } from "@/components/ui/button";

export function DeferredPdf({
  src,
  title,
  height = 640,
  openLabel = "Show PDF",
}: {
  src: string;
  title: string;
  height?: number;
  openLabel?: string;
}) {
  const [open, setOpen] = useState(false);

  if (open) {
    return <EmbeddedPdf src={src} title={title} height={height} />;
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-dashed border-border bg-card">
      <header className="border-b border-border px-5 py-4">
        <h2 className="text-base font-semibold tracking-[-0.03em]">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          The PDF stays closed until you open it, so the score can load first.
        </p>
      </header>
      <div className="px-5 py-4">
        <Button type="button" variant="outline" className="h-10" onClick={() => setOpen(true)}>
          {openLabel}
        </Button>
      </div>
    </section>
  );
}
