"use client";

import * as stylex from "@stylexjs/stylex";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const styles = stylex.create({
  button: {
    height: "2.75rem",
  },
});

export function RequestRetry({
  title,
  description,
  retryLabel = "Retry request",
  pending = false,
  dismissible = false,
  onRetry,
  onDismiss,
  layout = "overlay",
}: {
  title: string;
  description: string;
  retryLabel?: string;
  pending?: boolean;
  dismissible?: boolean;
  onRetry: () => void;
  onDismiss?: () => void;
  layout?: "overlay" | "panel";
}) {
  const card = (
    <div
      role="alertdialog"
      aria-modal={layout === "overlay"}
      aria-labelledby="request-retry-title"
      aria-describedby="request-retry-copy"
      className="request-retry-card"
    >
      <p className="request-retry-kicker">Timeout</p>
      <h2 id="request-retry-title">{title}</h2>
      <p id="request-retry-copy">{description}</p>
      <div className="request-retry-actions">
        <Button
          type="button"
          xstyle={styles.button}
          disabled={pending}
          autoFocus
          onClick={onRetry}
        >
          {pending ? <Spinner /> : null}
          {pending ? "Retrying…" : retryLabel}
        </Button>
        {dismissible && onDismiss ? (
          <Button
            type="button"
            variant="outline"
            xstyle={styles.button}
            disabled={pending}
            onClick={onDismiss}
          >
            Dismiss
          </Button>
        ) : null}
      </div>
    </div>
  );

  if (layout === "panel") return card;

  return (
    <div className="request-retry-overlay">
      {card}
    </div>
  );
}
