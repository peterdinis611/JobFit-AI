"use client";

import { useEffect, useState } from "react";
import { fill } from "@/lib/i18n/config";
import { currentDictionary, useI18n } from "@/lib/i18n/provider";

export function useRetryWait(seconds: number) {
  const total = Math.max(0, Math.ceil(seconds));
  const [seen, setSeen] = useState(total);
  const [elapsed, setElapsed] = useState(0);

  if (seen !== total) {
    setSeen(total);
    setElapsed(0);
  }

  useEffect(() => {
    if (total <= 0) return;
    const timer = window.setInterval(() => {
      setElapsed((current) => current + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [total]);

  if (total <= 0) return 0;
  return Math.max(0, total - elapsed);
}

export function retryWaitLabel(
  left: number,
  ready = currentDictionary().common.retry,
  retryIn = currentDictionary().extra.retryIn,
) {
  if (left <= 0) return ready;
  return fill(retryIn, { seconds: left });
}

export function StatusWait({ seconds }: { seconds: number }) {
  const { dict } = useI18n();
  const total = Math.max(0, Math.ceil(seconds));
  const left = useRetryWait(total);
  if (total <= 0) return null;
  const progress = Math.min(1, Math.max(0, 1 - left / total));

  return (
    <div className="miss-wait miss-rise miss-rise-4" role="timer" aria-live="polite">
      <span className="miss-wait-label">
        {left > 0 ? fill(dict.extra.retryIn, { seconds: left }) : dict.extra.retryReady}
      </span>
      <span className="miss-wait-rail" aria-hidden="true">
        <span
          className="miss-wait-fill"
          style={{ transform: `scaleX(${progress})` }}
        />
      </span>
    </div>
  );
}
