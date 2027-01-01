import { LegalPage } from "@/components/landing/legal-page";
import { getRequestI18n } from "@/lib/i18n/get-locale";
import { publicPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const { dict, locale } = await getRequestI18n();
  return publicPageMetadata({
    title: dict.landing.privacy,
    description: dict.legal.privacyMeta,
    path: "/privacy",
    locale,
  });
}

export default async function PrivacyPage() {
  const { dict } = await getRequestI18n();
  return (
    <LegalPage kicker={dict.legal.privacyKicker} title={dict.legal.privacyTitle}>
      <p>{dict.legal.privacy1}</p>
      <p>{dict.legal.privacy2}</p>
      <p>{dict.legal.privacy3}</p>
      <p>{dict.legal.privacy4}</p>
    </LegalPage>
  );
}
