import { NextResponse } from "next/server";
import { ensureProfile } from "@/lib/auth";
import { safeAuthNext } from "@/lib/auth-email";
import { normalizeDisplayName } from "@/lib/normalize";
import { isRecoveryNext, rejectExpiredPasswordReset } from "@/lib/password-reset";
import { postSignUpPath } from "@/lib/post-auth";
import { assertRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request-ip";
import { createServerSupabase } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const requestedNext = url.searchParams.get("next");
  const recovery = isRecoveryNext(requestedNext);
  const fail = new URL(recovery ? "/auth/error?reason=reset" : "/auth/error", url.origin);

  try {
    await assertRateLimit(
      `auth:callback:${clientIp(request.headers)}`,
      RATE_LIMITS.callback.limit,
      RATE_LIMITS.callback.windowMs,
    );
  } catch {
    return NextResponse.redirect(new URL("/429", url.origin));
  }

  if (!code) {
    return NextResponse.redirect(fail);
  }

  const supabase = await createServerSupabase();
  if (!supabase) {
    return NextResponse.redirect(fail);
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    return NextResponse.redirect(fail);
  }

  if (recovery && (await rejectExpiredPasswordReset(supabase))) {
    return NextResponse.redirect(fail);
  }

  await ensureProfile(
    data.user.id,
    normalizeDisplayName(
      String(data.user.user_metadata?.display_name ?? data.user.email?.split("@")[0] ?? "You"),
    ) || "You",
  );

  const next = recovery
    ? "/reset-password"
    : requestedNext
      ? safeAuthNext(requestedNext)
      : await postSignUpPath(data.user.id);

  return NextResponse.redirect(new URL(next, url.origin));
}
