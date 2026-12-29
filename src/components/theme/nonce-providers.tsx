import { headers } from "next/headers";
import type { ReactNode } from "react";
import { ScrollToTop } from "@/components/app/scroll-to-top";
import { AppProviders } from "@/components/providers/app-providers";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { ThemeSileo } from "@/components/theme/theme-sileo";

export async function NonceProviders({ children }: { children: ReactNode }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <ThemeProvider nonce={nonce}>
      <AppProviders>
        <div className="studio-grain" aria-hidden />
        {children}
        <ScrollToTop />
        <ThemeSileo />
      </AppProviders>
    </ThemeProvider>
  );
}
