"use client";

import * as stylex from "@stylexjs/stylex";
import dynamic from "next/dynamic";
import { PreloadStatus } from "@/components/app/preload-status";
import { currentDictionary } from "@/lib/i18n/provider";
import { PdfErrorBoundary } from "@/components/pdf/pdf-error-boundary";
import { sx } from "@/lib/sx";
import { styles } from "@/styles/components/pdf/embedded-pdf.stylex";

const PDFViewer = dynamic(
  () => import("@embedpdf/viewer-react").then((mod) => mod.PDFViewer),
  {
    ssr: false,
    loading: () => (
      <div {...stylex.props(styles.loading)}>
        <PreloadStatus label={currentDictionary().loading.pdf} />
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
        {...sx(
          compact ? "embedded-pdf embedded-pdf-compact" : "embedded-pdf",
          styles.section,
          compact ? null : styles.sectionFull,
        )}
      >
        {compact ? null : (
          <header {...stylex.props(styles.header)}>
            <h2 {...stylex.props(styles.title)}>{title}</h2>
            <p {...stylex.props(styles.copy)}>
              Scroll, zoom, and search the PDF without leaving the workspace.
            </p>
          </header>
        )}
        <div
          {...stylex.props(styles.frame)}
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
            {...stylex.props(styles.viewer)}
          />
        </div>
      </section>
    </PdfErrorBoundary>
  );
}
