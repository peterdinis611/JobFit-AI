import { NextResponse } from "next/server";
import { ensureProfile } from "@/lib/auth";
import { safeNextPath } from "@/lib/auth-email";
import { postAuthPath } from "@/lib/post-auth";
import { createServerSupabase } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const requestedNext = url.searchParams.get("next");
  const fail = new URL("/auth/error", url.origin);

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

  await ensureProfile(
    data.user.id,
    String(data.user.user_metadata?.display_name ?? data.user.email?.split("@")[0] ?? "You"),
  );

  const next = requestedNext
    ? safeNextPath(requestedNext)
    : await postAuthPath(data.user.id);

  return NextResponse.redirect(new URL(next, url.origin));
}
