"use client";

import { useEffect, useState } from "react";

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

export function retryWaitLabel(left: number, ready = "Retry request") {
  if (left <= 0) return ready;
  return `Retry in ${left}s`;
}
