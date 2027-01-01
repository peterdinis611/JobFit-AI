"use client";

import { useState } from "react";
import * as stylex from "@stylexjs/stylex";
import { retryWaitLabel, useRetryWait } from "@/components/app/retry-wait";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useI18n } from "@/lib/i18n/provider";

const styles = stylex.create({
  button: {
    height: "2.75rem",
  },
});

export function ReloadButton({
  label,
  href,
  waitSeconds = 0,
}: {
  label?: string;
  href?: string;
  waitSeconds?: number;
}) {
  const { dict } = useI18n();
  const ready = label ?? dict.common.retry;
  const [pending, setPending] = useState(false);
  const left = useRetryWait(waitSeconds);
  const waiting = left > 0;

  return (
    <Button
      type="button"
      className={waiting ? "miss-retry is-waiting" : "miss-retry"}
      xstyle={styles.button}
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
      {pending ? dict.common.retrying : retryWaitLabel(left, ready, dict.extra.retryIn)}
    </Button>
  );
}
