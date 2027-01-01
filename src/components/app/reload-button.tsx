"use client";

import { useState } from "react";
import { retryWaitLabel, useRetryWait } from "@/components/app/retry-wait";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export function ReloadButton({
  label = "Retry request",
  href,
  waitSeconds = 0,
}: {
  label?: string;
  href?: string;
  waitSeconds?: number;
}) {
  const [pending, setPending] = useState(false);
  const left = useRetryWait(waitSeconds);
  const waiting = left > 0;

  return (
    <Button
      type="button"
      className="h-11"
      disabled={pending || waiting}
      onClick={() => {
        if (waiting) return;
        setPending(true);
        if (href) {
          window.location.assign(href);
          return;
        }
        window.location.reload();
      }}
    >
      {pending ? <Spinner /> : null}
      {pending ? "Retrying…" : retryWaitLabel(left, label)}
    </Button>
  );
}
