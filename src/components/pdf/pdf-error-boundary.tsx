"use client";

import * as stylex from "@stylexjs/stylex";
import { useTransition } from "react";
import { catchError, type ErrorInfo } from "next/error";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useI18n } from "@/lib/i18n/provider";
import { styles } from "@/styles/components/pdf/pdf-error-boundary.stylex";

function PdfErrorFallbackView({
  title,
  retry,
}: {
  title: string;
  retry: ErrorInfo["retry"];
}) {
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

function PdfErrorFallback(
  { title }: { title: string },
  { retry }: ErrorInfo,
) {
  return <PdfErrorFallbackView title={title} retry={retry} />;
}

export const PdfErrorBoundary = catchError(PdfErrorFallback);
