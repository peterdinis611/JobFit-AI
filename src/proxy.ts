import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { statusForPath } from "@/lib/http-status";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/supabase/keys";

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const code = request.nextUrl.searchParams.get("code");
  const tokenHash = request.nextUrl.searchParams.get("token_hash");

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

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", `${path}${request.nextUrl.search}`);
  const status = statusForPath(path);
  const response = NextResponse.next({
    request: { headers: requestHeaders },
    ...(status ? { status } : {}),
  });
  if (status === 429) {
    response.headers.set("Retry-After", "60");
  }
  if (!isSupabaseConfigured()) return response;

  const supabase = createServerClient(supabaseUrl(), supabaseAnonKey(), {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value, options }) => {
          request.cookies.set(name, value);
          response.cookies.set(name, value, options);
        });
      },
    },
  });
  const { data } = await supabase.auth.getClaims();
  if (data?.claims.sub) {
    clearSettledPkceCookies(request, response);
  }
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

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
