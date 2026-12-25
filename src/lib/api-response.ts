import { NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { unauthorizedHref } from "@/lib/auth-email";
import { isConnectionError } from "@/lib/connection-error";
import { isDatabaseError } from "@/lib/db-retry";
import { RateLimitError } from "@/lib/rate-limit";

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

export function rateLimitedApiResponse(error: RateLimitError) {
  return textResponse("Too many requests. Wait a moment, then retry.", 429, {
    "Retry-After": String(error.retryAfter),
  });
}

export async function withApiErrors(
  label: string,
  handler: () => Promise<Response>,
) {
  try {
    return await handler();
  } catch (error) {
    unstable_rethrow(error);
    console.error(label, error);
    if (error instanceof RateLimitError) {
      return rateLimitedApiResponse(error);
    }
    if (isDatabaseError(error) || isConnectionError(error)) {
      return textResponse("The workspace is temporarily unavailable. Try again.", 503);
    }
    return textResponse("The file could not be prepared. Try again.", 500);
  }
}
