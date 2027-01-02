import { getUser } from "@/lib/auth";
import { safeAuthNext } from "@/lib/auth-email";
import { isSupabaseConfigured } from "@/lib/supabase/keys";
import { getProfile } from "@/server/db/queries";
import { isOnboardingComplete } from "@/lib/onboarding/profile";

export const signedOutLandingCtas = {
  startHref: "/sign-up",
  accountHref: "/sign-in",
  accountLabel: "Sign in",
} as const;

export const signedInHomePath = "/dashboard";

export async function postSignUpPath(userId: string) {
  const profile = await getProfile(userId);
  if (!isOnboardingComplete(profile.onboarding)) return "/onboarding";
  return signedInHomePath;
}

export async function postAuthPath(userId: string) {
  return postSignUpPath(userId);
}

export function isFirstAccountConfirm(type: string | null | undefined) {
  return type === "signup" || type === "email";
}

export function signInReturnPath(nextPath?: string | null) {
  const path = safeAuthNext(nextPath, signedInHomePath);
  const pathname = path.split("?")[0] ?? path;
  if (pathname === "/onboarding") return signedInHomePath;
  return path;
}

export async function landingCtas() {
  if (!isSupabaseConfigured()) return signedOutLandingCtas;

  try {
    const user = await getUser();
    if (!user) return signedOutLandingCtas;

    return {
      startHref: signedInHomePath,
      accountHref: signedInHomePath,
      accountLabel: "Dashboard",
    };
  } catch {
    return signedOutLandingCtas;
  }
}
