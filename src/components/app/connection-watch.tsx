"use client";

import { useEffect, useSyncExternalStore } from "react";
import { RequestRetry } from "@/components/app/request-retry";
import {
  getRequestRetryPrompt,
  getServerRequestRetryPrompt,
  subscribeRequestRetry,
} from "@/lib/request-retry-store";
import { installRequestWatch, watchBusyFallback } from "@/lib/watch-requests";

installRequestWatch();

export function ConnectionWatch() {
  const prompt = useSyncExternalStore(
    subscribeRequestRetry,
    getRequestRetryPrompt,
    getServerRequestRetryPrompt,
  );

  useEffect(() => watchBusyFallback(), []);

  if (!prompt) return null;

  return (
    <RequestRetry
      title={prompt.title}
      description={prompt.description}
      retryLabel={prompt.retryLabel}
      pending={prompt.pending}
      dismissible={prompt.dismissible}
      onRetry={prompt.retry}
      onDismiss={prompt.dismiss}
    />
  );
}
