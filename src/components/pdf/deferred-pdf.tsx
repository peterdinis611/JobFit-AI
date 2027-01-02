"use client";

import * as stylex from "@stylexjs/stylex";
import { useState } from "react";
import { EmbeddedPdf } from "@/components/pdf/embedded-pdf";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/provider";
import { styles } from "@/styles/components/pdf/deferred-pdf.stylex";

export function DeferredPdf({
  src,
  title,
  height = 640,
  openLabel,
}: {
  src: string;
  title: string;
  height?: number;
  openLabel?: string;
}) {
  const { dict } = useI18n();
  const [open, setOpen] = useState(false);

  if (open) {
    return <EmbeddedPdf src={src} title={title} height={height} />;
  }

  return (
    <section {...stylex.props(styles.section)}>
      <header {...stylex.props(styles.header)}>
        <h2 {...stylex.props(styles.title)}>{title}</h2>
        <p {...stylex.props(styles.copy)}>
          {dict.extra.pdfClosed}
        </p>
      </header>
      <div {...stylex.props(styles.body)}>
        <Button type="button" variant="outline" xstyle={styles.btnH10} onClick={() => setOpen(true)}>
          {openLabel ?? dict.analyses.showPdf}
        </Button>
      </div>
    </section>
  );
}
