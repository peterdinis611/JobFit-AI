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
import { getDisplayName, getProfile } from "@/server/db/queries";
import { JobSearchSettingsForm } from "@/components/settings/job-search-form";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { getRequestI18n } from "@/lib/i18n/get-locale";
import { localizedRoute } from "@/lib/i18n/labels";
import { styles } from "@/styles/app/(app)/settings/page.stylex";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getRequestI18n();
  return privatePageMetadata({
    title: dict.nav.settingsTitle,
    description: dict.nav.settingsDescription,
  });
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<RouteShell href="/settings" />}>
      <AuthenticatedSettings />
    </Suspense>
  );
}

async function AuthenticatedSettings() {
  await requireUser();
  const { dict } = await getRequestI18n();
  const route = localizedRoute(dict, "/settings")!;
  return (
    <div {...stylex.props(styles.stack)}>
      <PageHeader
        title={route.title}
        description={route.description}
        crumbs={route.crumbs}
      />
      <Suspense fallback={<SettingsFallback />}>
        <SettingsContent />
      </Suspense>
    </div>
  );
}

async function SettingsContent() {
  const user = await requireUser();
  const { dict } = await getRequestI18n();
  const displayName = await getDisplayName(user.id);
  const profile = await getProfile(user.id);

  return (
    <div {...stylex.props(styles.stack)}>
      <section aria-labelledby="settings-language" {...stylex.props(styles.panel)}>
        <h2 id="settings-language" {...stylex.props(styles.title)}>{dict.settings.language}</h2>
        <p {...stylex.props(styles.copy)}>{dict.settings.languageCopy}</p>
        <div {...stylex.props(styles.formWrap)}>
          <LanguageSwitcher compact={false} />
        </div>
      </section>
      <section aria-labelledby="settings-search" {...stylex.props(styles.panel)}>
        <h2 id="settings-search" {...stylex.props(styles.title)}>{dict.settings.search}</h2>
        <p {...stylex.props(styles.copy)}>{dict.settings.searchCopy}</p>
        <div {...stylex.props(styles.formWrap)}>
          <JobSearchSettingsForm displayName={displayName} profile={profile.onboarding} />
        </div>
      </section>
      <section aria-labelledby="settings-account" {...stylex.props(styles.panel)} data-tour="settings-account">
        <h2 id="settings-account" {...stylex.props(styles.title)}>{dict.settings.account}</h2>
        <div {...stylex.props(styles.formWrap)}>
          <AccountSettingsForm
            displayName={displayName}
            email={user.email ?? ""}
          />
        </div>
      </section>
      <section aria-labelledby="settings-password" {...stylex.props(styles.panel)} data-tour="settings-password">
        <h2 id="settings-password" {...stylex.props(styles.title)}>{dict.settings.password}</h2>
        <div {...stylex.props(styles.formWrap)}>
          <PasswordSettingsForm />
        </div>
      </section>
      <section aria-labelledby="settings-delete" {...stylex.props(styles.panel)} data-tour="settings-delete">
        <h2 id="settings-delete" {...stylex.props(styles.title)}>{dict.settings.delete}</h2>
        <p {...stylex.props(styles.copy)}>{dict.settings.deleteCopy}</p>
        <div {...stylex.props(styles.formWrap)}>
          <DeleteAccountForm />
        </div>
      </section>
    </div>
  );
}
