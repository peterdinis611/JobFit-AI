import { LandingHeader } from "@/components/landing/landing-header";
import { LandingSearch } from "@/components/landing/landing-search";
import { landingCtas } from "@/lib/post-auth";

export function LandingHeaderFallback() {
  return <LandingHeader />;
}

export async function LandingSessionHeader() {
  const ctas = await landingCtas();
  return <LandingHeader {...ctas} />;
}

export function LandingSearchFallback() {
  return <LandingSearch startHref="/sign-up" />;
}

export async function LandingSessionSearch() {
  const { startHref } = await landingCtas();
  return <LandingSearch startHref={startHref} />;
}
