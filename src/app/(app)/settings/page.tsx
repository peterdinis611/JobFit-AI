import * as stylex from "@stylexjs/stylex";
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
import { getDisplayName } from "@/server/db/queries";
import { appRouteFor } from "@/lib/app-routes";
import { color, radius } from "@/styles/tokens.stylex";

export const metadata: Metadata = privatePageMetadata({
  title: "Settings",
  description: "Update the name on this workspace, the login email, or the password.",
});

const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1.5rem",
  },
  panel: {
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: "1.25rem",
  },
  title: {
    fontSize: "1rem",
    fontWeight: 600,
    letterSpacing: "-0.03em",
  },
  formWrap: {
    marginTop: "1rem",
  },
  copy: {
    marginTop: "0.5rem",
    maxWidth: "36rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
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
    <div {...stylex.props(styles.stack)}>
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
  const displayName = await getDisplayName(user.id);

  return (
    <div {...stylex.props(styles.stack)}>
      <section {...stylex.props(styles.panel)} data-tour="settings-account">
        <h2 {...stylex.props(styles.title)}>Account</h2>
        <div {...stylex.props(styles.formWrap)}>
          <AccountSettingsForm
            displayName={displayName}
            email={user.email ?? ""}
          />
        </div>
      </section>
      <section {...stylex.props(styles.panel)} data-tour="settings-password">
        <h2 {...stylex.props(styles.title)}>Password</h2>
        <div {...stylex.props(styles.formWrap)}>
          <PasswordSettingsForm />
        </div>
      </section>
      <section {...stylex.props(styles.panel)} data-tour="settings-delete">
        <h2 {...stylex.props(styles.title)}>Delete workspace</h2>
        <p {...stylex.props(styles.copy)}>
          This removes saved resumes, analyses, and the signed-in session from this app.
        </p>
        <div {...stylex.props(styles.formWrap)}>
          <DeleteAccountForm />
        </div>
      </section>
    </div>
  );
}
