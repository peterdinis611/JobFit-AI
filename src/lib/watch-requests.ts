import { isAbortError, isConnectionError } from "@/lib/connection-error";
import {
  getRequestRetryPrompt,
  hideRequestRetry,
  showRequestRetry,
  updateRequestRetry,
} from "@/lib/request-retry-store";

const STALL_MS = 10_000;
const ACTION_STALL_MS = 18_000;
const WATCH_FLAG = "__jobfitRequestWatch";

type WatchedFetch = typeof fetch & { [WATCH_FLAG]?: boolean };

type RequestKind = "navigation" | "action" | "api" | "other";

function headerValue(
  input: RequestInfo | URL,
  init: RequestInit | undefined,
  name: string,
) {
  const fromInit = new Headers(init?.headers).get(name);
  if (fromInit) return fromInit;
  if (typeof Request !== "undefined" && input instanceof Request) {
    return input.headers.get(name);
  }
  return null;
}

function requestUrl(input: RequestInfo | URL) {
  if (typeof input === "string") return input;
  if (input instanceof URL) return input.href;
  return input.url;
}

function sameOrigin(url: string) {
  try {
    return new URL(url, window.location.href).origin === window.location.origin;
  } catch {
    return false;
  }
}

function isPrefetch(input: RequestInfo | URL, init?: RequestInit) {
  return (
    headerValue(input, init, "Next-Router-Prefetch") === "1" ||
    headerValue(input, init, "Next-Router-Segment-Prefetch") != null
  );
}

function classify(input: RequestInfo | URL, init?: RequestInit): RequestKind | null {
  const url = requestUrl(input);
  if (!sameOrigin(url) || isPrefetch(input, init)) return null;
  if (headerValue(input, init, "Next-Action")) return "action";
  if (headerValue(input, init, "RSC") === "1") return "navigation";
  try {
    const path = new URL(url, window.location.href).pathname;
    if (path.startsWith("/api/")) return "api";
    if (path.startsWith("/_next/")) return "other";
  } catch {
    return null;
  }
  const method = (
    init?.method ||
    (typeof Request !== "undefined" && input instanceof Request ? input.method : "GET")
  ).toUpperCase();
  if (method === "GET" || method === "HEAD") return "navigation";
  return "other";
}

function pageHref(url: string) {
  const next = new URL(url, window.location.href);
  next.searchParams.delete("_rsc");
  return `${next.pathname}${next.search}${next.hash}`;
}

function reloadCurrent() {
  window.location.reload();
}

function retryNavigation(url: string) {
  const href = pageHref(url);
  if (href === `${window.location.pathname}${window.location.search}${window.location.hash}`) {
    reloadCurrent();
    return;
  }
  window.location.assign(href);
}

function promptCopy(kind: RequestKind, stalled: boolean) {
  if (stalled) {
    return {
      title: "This request is taking too long",
      description:
        "The workspace has not received a response yet. Retry the request if the connection timed out.",
    };
  }
  if (kind === "action") {
    return {
      title: "The request timed out",
      description:
        "The last action did not reach the workspace. Retry to send it again.",
    };
  }
  if (kind === "api") {
    return {
      title: "The file request timed out",
      description: "The file did not arrive. Retry to load it again.",
    };
  }
  return {
    title: "The connection timed out",
    description: "This view did not load. Retry the request to fetch it again.",
  };
}

function holdFailedRequest(
  run: () => Promise<Response>,
  kind: RequestKind,
  originalError: unknown,
): Promise<Response> {
  return new Promise((resolve, reject) => {
    const open = () => {
      const copy = promptCopy(kind, false);
      showRequestRetry({
        ...copy,
        retryLabel: "Retry request",
        pending: false,
        dismissible: true,
        retry: () => {
          updateRequestRetry({ pending: true, retryLabel: "Retrying…" });
          void run()
            .then((response) => {
              hideRequestRetry();
              resolve(response);
            })
            .catch((error: unknown) => {
              if (isAbortError(error)) {
                hideRequestRetry();
                reject(error);
                return;
              }
              if (isConnectionError(error)) {
                open();
                return;
              }
              hideRequestRetry();
              reject(error);
            });
        },
        dismiss: () => {
          hideRequestRetry();
          reject(originalError);
        },
      });
    };
    open();
  });
}

export function installRequestWatch() {
  if (typeof window === "undefined") return;
  const current = window.fetch as WatchedFetch;
  if (current[WATCH_FLAG]) return;

  const originalFetch = current.bind(window);

  const watched: WatchedFetch = async (input, init) => {
    const kind = classify(input, init);
    if (!kind) return originalFetch(input, init);

    const url = requestUrl(input);
    const stallable = kind === "navigation" || kind === "api" || kind === "action";
    const stallMs = kind === "action" ? ACTION_STALL_MS : STALL_MS;
    let stallTimer = 0;
    let showedStall = false;
    if (stallable) {
      stallTimer = window.setTimeout(() => {
        if (getRequestRetryPrompt()) return;
        const copy = promptCopy(kind, true);
        showedStall = true;
        showRequestRetry({
          ...copy,
          retryLabel: "Retry request",
          pending: false,
          dismissible: true,
          retry: () => {
            hideRequestRetry();
            if (kind === "navigation") retryNavigation(url);
            else reloadCurrent();
          },
          dismiss: () => hideRequestRetry(),
        });
      }, stallMs);
    }

    try {
      return await originalFetch(input, init);
    } catch (error) {
      if (showedStall) hideRequestRetry();
      if (isAbortError(error) || !isConnectionError(error)) throw error;
      return holdFailedRequest(() => originalFetch(input, init), kind, error);
    } finally {
      if (stallTimer) window.clearTimeout(stallTimer);
      if (showedStall && getRequestRetryPrompt()?.title === "This request is taking too long") {
        hideRequestRetry();
      }
    }
  };

  watched[WATCH_FLAG] = true;
  window.fetch = watched;

  window.addEventListener("offline", () => {
    showRequestRetry({
      title: "You are offline",
      description: "Reconnect, then retry the request to load the latest workspace data.",
      retryLabel: "Retry request",
      pending: false,
      dismissible: true,
      retry: () => {
        hideRequestRetry();
        reloadCurrent();
      },
      dismiss: () => hideRequestRetry(),
    });
  });
}

export function watchBusyFallback(timeoutMs = STALL_MS) {
  if (typeof document === "undefined") return () => {};

  let seenAt = 0;
  let offered = false;
  const timer = window.setInterval(() => {
    const busy = document.querySelector("[aria-busy='true']");
    if (!busy) {
      seenAt = 0;
      offered = false;
      return;
    }
    if (!seenAt) {
      seenAt = Date.now();
      return;
    }
    if (offered || getRequestRetryPrompt() || Date.now() - seenAt < timeoutMs) return;
    offered = true;
    showRequestRetry({
      title: "This view is taking too long",
      description:
        "The page is still waiting on a request. Retry if the connection timed out.",
      retryLabel: "Retry request",
      pending: false,
      dismissible: true,
      retry: () => {
        hideRequestRetry();
        reloadCurrent();
      },
      dismiss: () => hideRequestRetry(),
    });
  }, 1000);

  return () => window.clearInterval(timer);
}
