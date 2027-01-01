"use client";

import * as stylex from "@stylexjs/stylex";
import { retryWaitLabel, useRetryWait } from "@/components/app/retry-wait";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CONNECTION_TIMEOUT_MESSAGE } from "@/lib/connection-error";
import { actionMessage } from "@/lib/form/action-message";
import { fill } from "@/lib/i18n/config";
import { localizeMessage } from "@/lib/i18n/messages";
import { useI18n } from "@/lib/i18n/provider";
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
  const { dict } = useI18n();
  const raw = actionMessage(result) ?? fallback;
  const message = raw ? localizeMessage(dict, raw) : raw;
  const waitSeconds = parseRateLimitWait(raw ?? undefined);
  const left = useRetryWait(waitSeconds);
  if (!message) return null;
  const retryable =
    raw === CONNECTION_TIMEOUT_MESSAGE ||
    raw === MATCH_TIMEOUT_MESSAGE ||
    waitSeconds > 0;
  const waiting = waitSeconds > 0 && left > 0;
  return (
    <Alert variant="destructive" className="form-error">
      <AlertTitle>{title ?? dict.common.requestFailed}</AlertTitle>
      <AlertDescription xstyle={styles.description}>
        <span>
          {waiting
            ? fill(dict.extra.rateLimitWait, { seconds: left })
            : waitSeconds > 0
              ? dict.common.waitOver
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
            {retryWaitLabel(waiting ? left : 0, dict.common.retry, dict.extra.retryIn)}
          </Button>
        ) : null}
      </AlertDescription>
    </Alert>
  );
}
