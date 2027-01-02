"use client";

import * as stylex from "@stylexjs/stylex";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { ProgressStatus } from "@/components/app/progress-status";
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
        <ProgressStatus
          compact
          title={currentDictionary().loading.pdf}
          detail={currentDictionary().loading.viewDetail}
        />
      </div>
    ),
  },
);

export function EmbeddedPdf({
  src,
  title,
  height = 640,
  compact = false,
  defer = false,
}: {
  src: string;
  title: string;
  height?: number;
  compact?: boolean;
  defer?: boolean;
}) {
  const [ready, setReady] = useState(!defer);

  useEffect(() => {
    if (!defer) return;
    const idle = window.requestIdleCallback?.(() => setReady(true), { timeout: 700 });
    if (idle) {
      return () => window.cancelIdleCallback?.(idle);
    }
    const timer = window.setTimeout(() => setReady(true), 120);
    return () => window.clearTimeout(timer);
  }, [defer]);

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
              {currentDictionary().extra.pdfViewerCopy}
            </p>
          </header>
        )}
        <div
          {...stylex.props(styles.frame)}
          ref={(node) => {
            node?.style.setProperty("height", `${height}px`);
          }}
        >
          {ready ? (
            <PDFViewer
              src={src}
              theme="system"
              readOnly
              features={{ forms: false }}
              fetch={(url) => fetch(url, { credentials: "include" })}
              {...stylex.props(styles.viewer)}
            />
          ) : (
            <div {...stylex.props(styles.loading)}>
              <ProgressStatus
                compact
                title={currentDictionary().loading.pdf}
                detail={currentDictionary().loading.viewDetail}
              />
            </div>
          )}
        </div>
      </section>
    </PdfErrorBoundary>
  );
}
