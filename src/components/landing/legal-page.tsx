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
import { landing } from "@/styles/components/landing/landing-shell.stylex";
import { styles } from "@/styles/components/landing/legal-page.stylex";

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
    <div {...sx("landing-home", landing.home)}>
      <LandingSkip />
      <div {...stylex.props(landing.shell)}>
        <Suspense fallback={<LandingHeaderFallback />}>
          <LandingSessionHeader />
        </Suspense>
        <main id="content" tabIndex={-1} {...sx(undefined, landing.legalPage, styles.outlineNone)}>
          <p {...stylex.props(landing.legalKicker)}>{kicker}</p>
          <h1 {...stylex.props(landing.legalTitle)}>{title}</h1>
          <article className="legal-copy" {...stylex.props(landing.legalCopy)}>
            {children}
          </article>
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
