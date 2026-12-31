import { getUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/keys";
import { getProfile } from "@/server/db/queries";

export const signedOutLandingCtas = {
  startHref: "/sign-up",
  accountHref: "/sign-in",
  accountLabel: "Sign in",
} as const;

export async function postAuthPath(userId: string) {
  const profile = await getProfile(userId);
  return profile.resume?.text ? "/dashboard" : "/onboarding";
}

export async function landingCtas() {
  if (!isSupabaseConfigured()) return signedOutLandingCtas;

  try {
    const user = await getUser();
    if (!user) return signedOutLandingCtas;

    const startHref = await postAuthPath(user.id);
    return {
      startHref,
      accountHref: startHref,
      accountLabel: startHref === "/onboarding" ? "Continue" : "Dashboard",
    };
  } catch {
    return signedOutLandingCtas;
  }
}
