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
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { getRequestI18n } from "@/lib/i18n/get-locale";
import { localizedRoute } from "@/lib/i18n/labels";
import { color, radius } from "@/styles/tokens.stylex";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getRequestI18n();
  return privatePageMetadata({
    title: dict.nav.settingsTitle,
    description: dict.nav.settingsDescription,
  });
}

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

  return (
    <div {...stylex.props(styles.stack)}>
      <section {...stylex.props(styles.panel)}>
        <h2 {...stylex.props(styles.title)}>{dict.settings.language}</h2>
        <p {...stylex.props(styles.copy)}>{dict.settings.languageCopy}</p>
        <div {...stylex.props(styles.formWrap)}>
          <LanguageSwitcher />
        </div>
      </section>
      <section {...stylex.props(styles.panel)} data-tour="settings-account">
        <h2 {...stylex.props(styles.title)}>{dict.settings.account}</h2>
        <div {...stylex.props(styles.formWrap)}>
          <AccountSettingsForm
            displayName={displayName}
            email={user.email ?? ""}
          />
        </div>
      </section>
      <section {...stylex.props(styles.panel)} data-tour="settings-password">
        <h2 {...stylex.props(styles.title)}>{dict.settings.password}</h2>
        <div {...stylex.props(styles.formWrap)}>
          <PasswordSettingsForm />
        </div>
      </section>
      <section {...stylex.props(styles.panel)} data-tour="settings-delete">
        <h2 {...stylex.props(styles.title)}>{dict.settings.delete}</h2>
        <p {...stylex.props(styles.copy)}>{dict.settings.deleteCopy}</p>
        <div {...stylex.props(styles.formWrap)}>
          <DeleteAccountForm />
        </div>
      </section>
    </div>
  );
}
