"use client";

import Link from "next/link";
import { siteYear } from "@/lib/site";
import { useI18n } from "@/lib/i18n/provider";

export function SiteFooter() {
  const { dict } = useI18n();
  return (
    <footer className="landing-footer landing-enter landing-enter-6">
      <p>jobfitAI · {siteYear}</p>
      <nav aria-label={dict.landing.legalNav}>
        <Link href="/privacy">{dict.landing.privacy}</Link>
        <Link href="/terms">{dict.landing.terms}</Link>
        <Link href="/contact">{dict.landing.contact}</Link>
      </nav>
    </footer>
  );
}
