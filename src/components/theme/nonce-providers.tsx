import { headers } from "next/headers";
import type { ReactNode } from "react";
import { ScrollToTop } from "@/components/app/scroll-to-top";
import { AppProviders } from "@/components/providers/app-providers";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { ThemeSileo } from "@/components/theme/theme-sileo";
import { getRequestI18n } from "@/lib/i18n/get-locale";
import { I18nProvider } from "@/lib/i18n/provider";

export async function NonceProviders({ children }: { children: ReactNode }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const { locale, dict } = await getRequestI18n();

  return (
    <I18nProvider locale={locale} dict={dict}>
      <script
        nonce={nonce}
        dangerouslySetInnerHTML={{
          __html: `document.documentElement.lang=${JSON.stringify(locale)}`,
        }}
      />
      <ThemeProvider nonce={nonce}>
        <AppProviders>
          <div className="studio-grain" aria-hidden />
          {children}
          <ScrollToTop />
          <ThemeSileo />
        </AppProviders>
      </ThemeProvider>
    </I18nProvider>
  );
}
