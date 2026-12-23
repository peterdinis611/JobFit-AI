"use client";

import dynamic from "next/dynamic";

const PDFViewer = dynamic(
  () => import("@embedpdf/viewer-react").then((mod) => mod.PDFViewer),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-[640px] place-items-center text-sm text-muted-foreground">
        Opening PDF…
      </div>
    ),
  },
);

export function EmbeddedPdf({
  src,
  title,
  height = 640,
}: {
  src: string;
  title: string;
  height?: number;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card">
      <header className="border-b border-border px-5 py-4">
        <h2 className="text-base font-semibold tracking-[-0.03em]">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Scroll, zoom, and search the PDF without leaving the workspace.
        </p>
      </header>
      <PDFViewer
        src={src}
        theme="system"
        readOnly
        features={{ forms: false }}
        fetch={(url) => fetch(url, { credentials: "include" })}
        style={{ height, width: "100%" }}
      />
    </section>
  );
}
