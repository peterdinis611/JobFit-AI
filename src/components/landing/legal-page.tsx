import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { LandingSkip } from "@/components/landing/landing-home-copy";
import {
  LandingHeaderFallback,
  LandingSessionHeader,
} from "@/components/landing/landing-session";
import { SiteFooter } from "@/components/landing/site-footer";
import { sx } from "@/lib/sx";

const styles = stylex.create({
  outlineNone: {
    outline: "none",
  },
});

export function LegalPage({
  kicker,
  title,
  children,
}: {
  kicker: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="landing-home">
      <LandingSkip />
      <div className="landing-shell">
        <Suspense fallback={<LandingHeaderFallback />}>
          <LandingSessionHeader />
        </Suspense>
        <main id="content" tabIndex={-1} {...sx("legal-page", styles.outlineNone)}>
          <p className="legal-kicker">{kicker}</p>
          <h1>{title}</h1>
          <div className="legal-copy">{children}</div>
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
