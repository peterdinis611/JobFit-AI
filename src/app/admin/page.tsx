import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { BrandMark } from "@/components/brand/brand-mark";
import { PreloadScreen } from "@/components/app/preload-status";
import { Button } from "@/components/ui/button";
import { unauthorizedHref } from "@/lib/auth-email";
import { getUser } from "@/lib/auth";
import { countAnalyses, getProfile } from "@/lib/workspace";

export const metadata: Metadata = {
  title: "Admin",
  description: "Workspace admin for the signed-in jobfitAI account.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return (
    <Suspense fallback={<PreloadScreen label="Opening admin" />}>
      <AdminContent />
    </Suspense>
  );
}

async function AdminContent() {
  await io();
  const user = await getUser();
  if (!user) redirect(unauthorizedHref("/admin"));

  const [profile, analysisCount] = await Promise.all([
    getProfile(user.id),
    countAnalyses(user.id),
  ]);

  return (
    <div className="grid min-h-svh place-items-center bg-background px-4 py-10">
      <div className="grid w-full max-w-2xl gap-6 rounded-2xl border border-border bg-card p-6 md:p-8">
        <BrandMark />
        <div>
          <p className="mt-8 text-sm text-muted-foreground">Admin</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em]">Workspace console</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
            This console shows the signed-in workspace only. Resume files and analyses stay private to this account.
          </p>
        </div>
        <dl className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border px-4 py-3">
            <dt className="text-sm text-muted-foreground">Name</dt>
            <dd className="mt-1 font-medium">{profile.displayName}</dd>
          </div>
          <div className="rounded-xl border border-border px-4 py-3">
            <dt className="text-sm text-muted-foreground">Email</dt>
            <dd className="mt-1 font-medium">{user.email || "Not set"}</dd>
          </div>
          <div className="rounded-xl border border-border px-4 py-3">
            <dt className="text-sm text-muted-foreground">Resumes</dt>
            <dd className="mt-1 font-medium">{profile.resumes.length}</dd>
          </div>
          <div className="rounded-xl border border-border px-4 py-3">
            <dt className="text-sm text-muted-foreground">Analyses</dt>
            <dd className="mt-1 font-medium">{analysisCount}</dd>
          </div>
        </dl>
        <div className="flex flex-wrap gap-3">
          <Button asChild className="h-11">
            <Link href="/settings" prefetch={true}>Open settings</Link>
          </Button>
          <Button asChild variant="outline" className="h-11">
            <Link href="/dashboard" prefetch={true}>Open dashboard</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
