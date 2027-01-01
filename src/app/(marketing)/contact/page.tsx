import Link from "next/link";
import { LegalPage } from "@/components/landing/legal-page";
import { getRequestI18n } from "@/lib/i18n/get-locale";
import { publicPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const { dict, locale } = await getRequestI18n();
  return publicPageMetadata({
    title: dict.landing.contact,
    description: dict.legal.contactMeta,
    path: "/contact",
    locale,
  });
}

export default async function ContactPage() {
  const { dict } = await getRequestI18n();
  return (
    <LegalPage kicker={dict.legal.contactKicker} title={dict.legal.contactTitle}>
      <p>{dict.legal.contact1}</p>
      <p>
        {dict.legal.contact2Before}
        <Link href="/settings">{dict.nav.settings}</Link>
        {dict.legal.contact2Mid}
        <Link href="/sign-up">{dict.common.signUp}</Link>
        {dict.legal.contact2After}
      </p>
      <p>
        {dict.legal.contact3Before}
        <Link href="/privacy">{dict.landing.privacy}</Link>
        {dict.legal.contact3Mid}
        <Link href="/terms">{dict.landing.terms}</Link>
        {dict.legal.contact3After}
      </p>
    </LegalPage>
  );
}
