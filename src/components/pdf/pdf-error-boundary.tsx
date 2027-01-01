"use client";

import * as stylex from "@stylexjs/stylex";
import { useTransition } from "react";
import { catchError, type ErrorInfo } from "next/error";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useI18n } from "@/lib/i18n/provider";
import { color, radius } from "@/styles/tokens.stylex";

const styles = stylex.create({
  section: {
    overflow: "hidden",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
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
  body: {
    display: "grid",
    gap: "0.75rem",
    paddingInline: "1.25rem",
    paddingBlock: "1.5rem",
  },
  muted: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  btn: {
    height: "2.5rem",
    width: "fit-content",
  },
});

function PdfErrorFallback(
  { title }: { title: string },
  { retry }: ErrorInfo,
) {
  const { dict } = useI18n();
  const [pending, startTransition] = useTransition();

  return (
    <section {...stylex.props(styles.section)}>
      <header {...stylex.props(styles.header)}>
        <h2 {...stylex.props(styles.title)}>{title}</h2>
        <p {...stylex.props(styles.copy)}>
          {dict.extra.pdfFailed}
        </p>
      </header>
      <div {...stylex.props(styles.body)}>
        <p {...stylex.props(styles.muted)}>
          {dict.extra.pdfFailedCopy}
        </p>
        <Button
          type="button"
          xstyle={styles.btn}
          disabled={pending}
          onClick={() => startTransition(() => retry())}
        >
          {pending ? <Spinner /> : null}
          {pending ? dict.analyses.reloading : dict.analyses.reloadViewer}
        </Button>
      </div>
    </section>
  );
}

export const PdfErrorBoundary = catchError(PdfErrorFallback);
