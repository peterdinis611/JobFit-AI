"use client";

import * as stylex from "@stylexjs/stylex";
import dynamic from "next/dynamic";
import { PreloadStatus } from "@/components/app/preload-status";
import { currentDictionary } from "@/lib/i18n/provider";
import { PdfErrorBoundary } from "@/components/pdf/pdf-error-boundary";
import { sx } from "@/lib/sx";
import { color, radius } from "@/styles/tokens.stylex";

const styles = stylex.create({
  loading: {
    display: "grid",
    height: "100%",
    minHeight: "20rem",
    placeItems: "center",
  },
  section: {
    overflow: "hidden",
    backgroundColor: color.card,
  },
  sectionFull: {
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
  },
  header: {
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: color.border,
    paddingInline: "1.25rem",
    paddingBlock: "1rem",
  },
  title: {
    fontSize: "1rem",
    fontWeight: 600,
    letterSpacing: "-0.03em",
  },
  copy: {
    marginTop: "0.25rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  frame: {
    height: "640px",
  },
  viewer: {
    height: "100%",
    width: "100%",
  },
});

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
