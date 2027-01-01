import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { AppShell } from "@/components/app/app-shell";
import { AppShellFallback } from "@/components/app/app-shell-fallback";
import { WorkspaceProviders } from "@/components/providers/workspace-providers";
import { getDashboardProfile, getDisplayName, listAnalyses } from "@/server/db/queries";
import { getUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/keys";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = isSupabaseConfigured() ? await getUser() : null;
  if (!user) {
    return <WorkspaceProviders>{children}</WorkspaceProviders>;
  }

  await io();
  void listAnalyses(user.id).catch(() => {});
  void getDashboardProfile(user.id).catch(() => {});
  const displayName = await getDisplayName(user.id);

  return (
    <WorkspaceProviders>
      <AppShell name={displayName || user.email || "You"}>{children}</AppShell>
    </WorkspaceProviders>
  );
}

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<AppShellFallback />}>
      <AuthenticatedLayout>{children}</AuthenticatedLayout>
    </Suspense>
  );
}
