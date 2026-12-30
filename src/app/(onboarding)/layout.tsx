import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { OnboardingFallback } from "@/components/onboarding/onboarding-fallback";
import { WorkspaceProviders } from "@/components/providers/workspace-providers";
import { ensureProfile, getUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/keys";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

async function OnboardingGuard({ children }: { children: React.ReactNode }) {
  const user = isSupabaseConfigured() ? await getUser() : null;
  if (!user) return <WorkspaceProviders>{children}</WorkspaceProviders>;

  await io();
  await ensureProfile(user.id, user.email?.split("@")[0] ?? "You");
  return <WorkspaceProviders>{children}</WorkspaceProviders>;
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
