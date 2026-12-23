import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { AppShell } from "@/components/app/app-shell";
import { AppShellFallback } from "@/components/app/app-shell-fallback";
import { getProfile } from "@/server/db/queries";
import { ensureProfile, getUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/keys";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured()) redirect("/sign-in");
  const user = await getUser();
  if (!user) redirect("/sign-in");
  await io();
  await ensureProfile(user.id, user.email?.split("@")[0] ?? "You");
  const profile = await getProfile(user.id);

  return (
    <AppShell name={profile.displayName || user.email || "You"}>{children}</AppShell>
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
