import { LegalPage } from "@/components/landing/legal-page";
import { getRequestI18n } from "@/lib/i18n/get-locale";
import { publicPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const { dict, locale } = await getRequestI18n();
  return publicPageMetadata({
    title: dict.landing.terms,
    description: dict.legal.termsMeta,
    path: "/terms",
    locale,
  });
}

export default async function TermsPage() {
  const { dict } = await getRequestI18n();
  return (
    <LegalPage kicker={dict.legal.termsKicker} title={dict.legal.termsTitle}>
      <p>{dict.legal.terms1}</p>
      <p>{dict.legal.terms2}</p>
      <p>{dict.legal.terms3}</p>
      <p>{dict.legal.terms4}</p>
    </LegalPage>
  );
}
