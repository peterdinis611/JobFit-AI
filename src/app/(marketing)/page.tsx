import * as stylex from "@stylexjs/stylex";
import { Suspense } from "react";
import { LandingHomeCopy, LandingSkip } from "@/components/landing/landing-home-copy";
import {
  LandingHeaderFallback,
  LandingSearchFallback,
  LandingSessionHeader,
  LandingSessionSearch,
} from "@/components/landing/landing-session";
import { LandingTour } from "@/components/app/product-tour";
import { JsonLd } from "@/components/seo/json-ld";
import { homeJsonLd, publicPageMetadata } from "@/lib/seo";
import { SiteFooter } from "@/components/landing/site-footer";
import { getRequestI18n } from "@/lib/i18n/get-locale";
import { styles } from "@/styles/app/(marketing)/page.stylex";
import { sx } from "@/lib/sx";
import { landing } from "@/styles/components/landing/landing-shell.stylex";

export async function generateMetadata() {
  const { dict, locale } = await getRequestI18n();
  return publicPageMetadata({
    title: dict.meta.title,
    description: dict.meta.description,
    path: "/",
    absoluteTitle: true,
    locale,
  });
}

async function HomeJsonLd() {
  const { locale } = await getRequestI18n();
  return <JsonLd data={homeJsonLd(locale)} />;
}

export default function HomePage() {
  return (
    <div {...sx("landing-home", landing.home)}>
      <Suspense fallback={null}>
        <HomeJsonLd />
      </Suspense>
      <LandingSkip />
      <div {...stylex.props(landing.shell)}>
        <Suspense fallback={<LandingHeaderFallback />}>
          <LandingSessionHeader />
        </Suspense>

        <main id="content" tabIndex={-1} {...stylex.props(styles.outlineNone)}>
          <LandingHomeCopy
            search={
              <Suspense fallback={<LandingSearchFallback />}>
                <LandingSessionSearch />
              </Suspense>
            }
          />
        </main>

        <SiteFooter />
      </div>
      <LandingTour />
    </div>
  );
}
