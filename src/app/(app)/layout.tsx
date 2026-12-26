import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { AppShell } from "@/components/app/app-shell";
import { AppShellFallback } from "@/components/app/app-shell-fallback";
import { getDisplayName } from "@/server/db/queries";
import { getUser } from "@/lib/auth";
import { signInHref } from "@/lib/auth-email";
import { currentRequestPath } from "@/lib/request-path";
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
  if (!isSupabaseConfigured()) redirect(signInHref(await currentRequestPath()));
  const user = await getUser();
  if (!user) redirect(signInHref(await currentRequestPath()));
  await io();
  const displayName = await getDisplayName(user.id);

  return (
    <AppShell name={displayName || user.email || "You"}>{children}</AppShell>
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
