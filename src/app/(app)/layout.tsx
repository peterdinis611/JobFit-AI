import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { AppShell } from "@/components/app/app-shell";
import { AppShellFallback } from "@/components/app/app-shell-fallback";
import {
  WorkspaceAccount,
  WorkspaceAccountFallback,
} from "@/components/app/workspace-account";
import { WorkspaceProviders } from "@/components/providers/workspace-providers";
import { getDashboardProfile, listAnalyses } from "@/server/db/queries";
import { getUser } from "@/lib/auth";
import { getRequestI18n } from "@/lib/i18n/get-locale";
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
  const { dict } = await getRequestI18n();
  const fallbackName = user.email || dict.common.you;

  return (
    <WorkspaceProviders>
      <AppShell
        account={
          <Suspense fallback={<WorkspaceAccountFallback name={fallbackName} />}>
            <WorkspaceAccount userId={user.id} fallback={fallbackName} />
          </Suspense>
        }
      >
        {children}
      </AppShell>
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
