import { NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { unauthorizedHref } from "@/lib/auth-email";
import { requestRetryPath, tooManyRequestsPath } from "@/lib/http-status";
import { isConnectionError } from "@/lib/connection-error";
import { isDatabaseError } from "@/lib/db-retry";
import { MatchBusyError } from "@/lib/match/gate";
import { RateLimitError } from "@/lib/rate-limit";
import { rateLimitMessage } from "@/lib/rate-limit-copy";

export function textResponse(
  body: string,
  status: number,
  headers?: HeadersInit,
) {
  return new Response(body, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      ...headers,
    },
  });
}

export function wantsHtml(request: Request) {
  const accept = request.headers.get("accept") ?? "";
  return accept.includes("text/html");
}

export function unauthorizedApiResponse(request: Request) {
  if (wantsHtml(request)) {
    const url = new URL(request.url);
    return NextResponse.redirect(new URL(unauthorizedHref(url.pathname), url.origin));
  }
  return textResponse("Sign in to continue.", 401);
}

export function rateLimitedApiResponse(error: RateLimitError, request?: Request) {
  if (request && wantsHtml(request)) {
    const url = new URL(request.url);
    return NextResponse.redirect(
      new URL(tooManyRequestsPath(requestRetryPath(url), error.retryAfter), url.origin),
      {
        headers: { "Retry-After": String(error.retryAfter) },
      },
    );
  }
  return textResponse(rateLimitMessage(error.retryAfter), 429, {
    "Retry-After": String(error.retryAfter),
  });
}

export async function withApiErrors(
  label: string,
  handler: () => Promise<Response>,
  request?: Request,
) {
  try {
    return await handler();
  } catch (error) {
    unstable_rethrow(error);
    console.error(label, error);
    if (error instanceof RateLimitError) {
      return rateLimitedApiResponse(error, request);
    }
    if (error instanceof MatchBusyError) {
      return textResponse(error.message, 503, {
        "Retry-After": String(error.retryAfter),
      });
    }
    if (isDatabaseError(error) || isConnectionError(error)) {
      return textResponse("The workspace is temporarily unavailable. Try again.", 503);
    }
    return textResponse("The file could not be prepared. Try again.", 500);
  }
}
