import { NextResponse } from "next/server";
import { ensureProfile } from "@/lib/auth";
import { safeAuthNext } from "@/lib/auth-email";
import { normalizeDisplayName } from "@/lib/normalize";
import { parseEmailOtpType } from "@/lib/otp";
import { isRecoveryNext, rejectExpiredPasswordReset } from "@/lib/password-reset";
import { isFirstAccountConfirm, postSignUpPath, signedInHomePath } from "@/lib/post-auth";
import { assertRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request-ip";
import { createServerSupabase } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const tokenHash = url.searchParams.get("token_hash");
  const type = parseEmailOtpType(url.searchParams.get("type"));
  const requestedNext = url.searchParams.get("next");
  const recovery = type === "recovery" || isRecoveryNext(requestedNext);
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

  if (!tokenHash || !type) {
    return NextResponse.redirect(fail);
  }

  const supabase = await createServerSupabase();
  if (!supabase) {
    return NextResponse.redirect(fail);
  }

  const { data, error } = await supabase.auth.verifyOtp({
    type,
    token_hash: tokenHash,
  });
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
      : isFirstAccountConfirm(type)
        ? await postSignUpPath(data.user.id)
        : signedInHomePath;

  return NextResponse.redirect(new URL(next, url.origin));
}
