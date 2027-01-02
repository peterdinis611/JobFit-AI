import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, isLocale } from "@/lib/i18n/config";
import { negotiateLocale } from "@/lib/i18n/negotiate";
import { requestRetryPath, statusForPath, tooManyRequestsPath } from "@/lib/http-status";
import { isRouterPrefetch, limitIncomingRequest } from "@/lib/rate-limit";
import { contentSecurityPolicy } from "@/lib/security-headers";
import { clientIp } from "@/lib/request-ip";
import { rateLimitMessage } from "@/lib/rate-limit-copy";
import { hasAmbiguousRequestFraming } from "@/lib/http-guard";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/supabase/keys";
import { SESSION_EMAIL_HEADER, SESSION_USER_HEADER } from "@/lib/session-headers";
import { isRecordId } from "@/lib/record-id";
import { normalizeEmail } from "@/lib/normalize";

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const code = request.nextUrl.searchParams.get("code");
  const tokenHash = request.nextUrl.searchParams.get("token_hash");

  if (hasAmbiguousRequestFraming(request.headers)) {
    return new NextResponse("Bad request.", {
      status: 400,
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  if (code && path !== "/auth/callback") {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/callback";
    return NextResponse.redirect(url);
  }

  if (tokenHash && path !== "/auth/confirm") {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/confirm";
    return NextResponse.redirect(url);
  }

  const limited = await limitIncomingRequest({
    ip: clientIp(request.headers),
    path,
    method: request.method,
    prefetch: isRouterPrefetch(request.headers),
  });
  if (!limited.ok) {
    return rateLimitedResponse(request, limited.retryAfter);
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = contentSecurityPolicy(nonce, {
    inlineStyles: path === "/email-preview",
  });
  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete("x-pathname");
  requestHeaders.delete(SESSION_USER_HEADER);
  requestHeaders.delete(SESSION_EMAIL_HEADER);
  requestHeaders.set("x-pathname", `${path}${request.nextUrl.search}`);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);
  const status = statusForPath(path);
  const pendingCookies: Array<{
    name: string;
    value: string;
    options?: Parameters<NextResponse["cookies"]["set"]>[2];
  }> = [];

  if (isSupabaseConfigured() && hasSupabaseAuthCookie(request)) {
    const supabase = createServerClient(supabaseUrl(), supabaseAnonKey(), {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            pendingCookies.push({ name, value, options });
          });
        },
      },
    });
    const { data } = await supabase.auth.getClaims();
    const userId = data?.claims.sub;
    if (userId && isRecordId(userId)) {
      requestHeaders.set(SESSION_USER_HEADER, userId);
      const email = data.claims.email;
      if (typeof email === "string" && email) {
        requestHeaders.set(SESSION_EMAIL_HEADER, normalizeEmail(email));
      }
    }
  }

  const response = NextResponse.next({
    request: { headers: requestHeaders },
    ...(status ? { status } : {}),
  });
  response.headers.set("Content-Security-Policy", csp);
  if (status === 429) {
    response.headers.set("Retry-After", "60");
  }
  persistLocaleCookie(request, response);
  for (const cookie of pendingCookies) {
    response.cookies.set(cookie.name, cookie.value, cookie.options);
  }
  if (requestHeaders.get(SESSION_USER_HEADER)) {
    clearSettledPkceCookies(request, response);
  }
  return response;
}

function rateLimitedResponse(request: NextRequest, retryAfter: number) {
  const headers = {
    "Retry-After": String(retryAfter),
    "Cache-Control": "private, no-store",
  };
  const accept = request.headers.get("accept") ?? "";
  if (accept.includes("text/html") && !request.nextUrl.pathname.startsWith("/api/")) {
    const response = NextResponse.redirect(
      new URL(tooManyRequestsPath(requestRetryPath(request.nextUrl), retryAfter), request.url),
    );
    response.headers.set("Retry-After", String(retryAfter));
    response.headers.set("Cache-Control", "private, no-store");
    persistLocaleCookie(request, response);
    return response;
  }

  const response = new NextResponse(rateLimitMessage(retryAfter), {
    status: 429,
    headers,
  });
  persistLocaleCookie(request, response);
  return response;
}

function clearSettledPkceCookies(
  request: NextRequest,
  response: NextResponse,
) {
  const prefix = supabaseCookiePrefix();
  if (!prefix) return;

  for (const cookie of request.cookies.getAll()) {
    if (
      cookie.name === `${prefix}-code-verifier` ||
      cookie.name === `${prefix}-flows-code-verifier` ||
      cookie.name.startsWith(`${prefix}-flow-`)
    ) {
      response.cookies.set(cookie.name, "", { path: "/", maxAge: 0 });
    }
  }
}

function supabaseCookiePrefix() {
  try {
    const host = new URL(supabaseUrl()).hostname;
    const ref = host.split(".")[0];
    return ref ? `sb-${ref}-auth-token` : "";
  } catch {
    return "";
  }
}

function persistLocaleCookie(request: NextRequest, response: NextResponse) {
  if (isLocale(request.cookies.get(LOCALE_COOKIE)?.value)) return;
  response.cookies.set(LOCALE_COOKIE, negotiateLocale(request.headers.get("accept-language")), {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
}

function hasSupabaseAuthCookie(request: NextRequest) {
  const prefix = supabaseCookiePrefix();
  if (!prefix) return false;
  return request.cookies.getAll().some(({ name }) => name === prefix || name.startsWith(`${prefix}.`));
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
