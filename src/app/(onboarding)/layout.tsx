import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { OnboardingFallback } from "@/components/onboarding/onboarding-fallback";
import { ensureProfile, getUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/keys";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

async function OnboardingGuard({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) redirect("/sign-in");
  const user = await getUser();
  if (!user) redirect("/sign-in");
  await io();
  await ensureProfile(user.id, user.email?.split("@")[0] ?? "You");
  return children;
}

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<OnboardingFallback />}>
      <OnboardingGuard>{children}</OnboardingGuard>
    </Suspense>
  );
}
