"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CONNECTION_TIMEOUT_MESSAGE } from "@/lib/connection-error";
import { actionMessage } from "@/lib/form/action-message";
import { MATCH_TIMEOUT_MESSAGE } from "@/lib/match/timeout";

export function FormError({
  result,
  fallback,
}: {
  result?: { serverError?: string; validationErrors?: unknown; data?: unknown };
  fallback?: string | null;
}) {
  const message = actionMessage(result) ?? fallback;
  if (!message) return null;
  const retryable =
    message === CONNECTION_TIMEOUT_MESSAGE || message === MATCH_TIMEOUT_MESSAGE;
  return (
    <Alert variant="destructive">
      <AlertDescription className="grid gap-3">
        <span>{message}</span>
        {retryable ? (
          <Button
            type="button"
            variant="outline"
            className="h-9 w-fit"
            onClick={(event) => {
              event.currentTarget.form?.requestSubmit();
            }}
          >
            Retry request
          </Button>
        ) : null}
      </AlertDescription>
    </Alert>
  );
}
