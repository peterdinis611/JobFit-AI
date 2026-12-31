import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/app/page-header";
import { privatePageMetadata } from "@/lib/seo";
import {
  AccountSettingsForm,
  DeleteAccountForm,
  PasswordSettingsForm,
} from "@/components/settings/settings-forms";
import { SettingsFallback } from "@/components/app/page-fallback";
import { RouteShell } from "@/components/app/route-shell";
import { requireUser } from "@/lib/auth";
import { getProfile } from "@/server/db/queries";
import { appRouteFor } from "@/lib/app-routes";

export const metadata: Metadata = privatePageMetadata({
  title: "Settings",
  description: "Update the name on this workspace, the login email, or the password.",
});

export default function SettingsPage() {
  return (
    <Suspense fallback={<RouteShell href="/settings" />}>
      <AuthenticatedSettings />
    </Suspense>
  );
}

async function AuthenticatedSettings() {
  await requireUser();
  return (
    <div className="grid gap-6">
      <PageHeader
        title={appRouteFor("/settings")!.title}
        description={appRouteFor("/settings")!.description}
        crumbs={[...appRouteFor("/settings")!.crumbs]}
      />
      <Suspense fallback={<SettingsFallback />}>
        <SettingsContent />
      </Suspense>
    </div>
  );
}

async function SettingsContent() {
  const user = await requireUser();
  const profile = await getProfile(user.id);

  return (
    <div className="grid gap-6">
      <section className="rounded-2xl border border-border bg-card p-5" data-tour="settings-account">
        <h2 className="text-base font-semibold tracking-[-0.03em]">Account</h2>
        <div className="mt-4">
          <AccountSettingsForm
            displayName={profile.displayName}
            email={user.email ?? ""}
          />
        </div>
      </section>
      <section className="rounded-2xl border border-border bg-card p-5" data-tour="settings-password">
        <h2 className="text-base font-semibold tracking-[-0.03em]">Password</h2>
        <div className="mt-4">
          <PasswordSettingsForm />
        </div>
      </section>
      <section className="rounded-2xl border border-border bg-card p-5" data-tour="settings-delete">
        <h2 className="text-base font-semibold tracking-[-0.03em]">Delete workspace</h2>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          This removes saved resumes, analyses, and the signed-in session from this app.
        </p>
        <div className="mt-4">
          <DeleteAccountForm />
        </div>
      </section>
    </div>
  );
}
