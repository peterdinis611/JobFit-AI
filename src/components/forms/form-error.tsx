"use client";

import * as stylex from "@stylexjs/stylex";
import { retryWaitLabel, useRetryWait } from "@/components/app/retry-wait";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CONNECTION_TIMEOUT_MESSAGE } from "@/lib/connection-error";
import { actionMessage } from "@/lib/form/action-message";
import { MATCH_TIMEOUT_MESSAGE } from "@/lib/match/timeout";
import { parseRateLimitWait } from "@/lib/rate-limit-copy";

const styles = stylex.create({
  description: {
    display: "grid",
    gap: "0.75rem",
  },
  retry: {
    height: "2.25rem",
    width: "fit-content",
  },
});

export function FormError({
  result,
  fallback,
  title,
}: {
  result?: { serverError?: string; validationErrors?: unknown; data?: unknown };
  fallback?: string | null;
  title?: string;
}) {
  const message = actionMessage(result) ?? fallback;
  const waitSeconds = parseRateLimitWait(message);
  const left = useRetryWait(waitSeconds);
  if (!message) return null;
  const retryable =
    message === CONNECTION_TIMEOUT_MESSAGE ||
    message === MATCH_TIMEOUT_MESSAGE ||
    waitSeconds > 0;
  const waiting = waitSeconds > 0 && left > 0;
  return (
    <Alert variant="destructive" className="form-error">
      <AlertTitle>{title ?? "This request could not finish"}</AlertTitle>
      <AlertDescription xstyle={styles.description}>
        <span>
          {waiting
            ? `Too many requests. Wait ${left} second${left === 1 ? "" : "s"}, then retry.`
            : waitSeconds > 0
              ? "The wait is over. Retry the request."
              : message}
        </span>
        {retryable ? (
          <Button
            type="button"
            variant="outline"
            xstyle={styles.retry}
            disabled={waiting}
            onClick={(event) => {
              if (waiting) return;
              event.currentTarget.form?.requestSubmit();
            }}
          >
            {retryWaitLabel(waiting ? left : 0)}
          </Button>
        ) : null}
      </AlertDescription>
    </Alert>
  );
}
