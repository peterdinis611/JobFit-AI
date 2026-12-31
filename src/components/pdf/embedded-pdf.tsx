"use client";

import dynamic from "next/dynamic";
import { PreloadStatus } from "@/components/app/preload-status";
import { PdfErrorBoundary } from "@/components/pdf/pdf-error-boundary";

const PDFViewer = dynamic(
  () => import("@embedpdf/viewer-react").then((mod) => mod.PDFViewer),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-full min-h-80 place-items-center">
        <PreloadStatus label="Opening PDF" />
      </div>
    ),
  },
);

export function EmbeddedPdf({
  src,
  title,
  height = 640,
  compact = false,
}: {
  src: string;
  title: string;
  height?: number;
  compact?: boolean;
}) {
  return (
    <PdfErrorBoundary title={title}>
      <section
        className={
          compact
            ? "embedded-pdf embedded-pdf-compact overflow-hidden bg-card"
            : "embedded-pdf overflow-hidden rounded-2xl border border-border bg-card"
        }
      >
        {compact ? null : (
          <header className="border-b border-border px-5 py-4">
            <h2 className="text-base font-semibold tracking-[-0.03em]">{title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Scroll, zoom, and search the PDF without leaving the workspace.
            </p>
          </header>
        )}
        <div
          className="h-[640px]"
          ref={(node) => {
            node?.style.setProperty("height", `${height}px`);
          }}
        >
          <PDFViewer
            src={src}
            theme="system"
            readOnly
            features={{ forms: false }}
            fetch={(url) => fetch(url, { credentials: "include" })}
            className="h-full w-full"
          />
        </div>
      </section>
    </PdfErrorBoundary>
  );
}
