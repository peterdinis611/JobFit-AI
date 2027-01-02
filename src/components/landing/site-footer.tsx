"use client";

import Link from "next/link";
import { siteYear } from "@/lib/site";
import * as stylex from "@stylexjs/stylex";
import { useI18n } from "@/lib/i18n/provider";
import { landing } from "@/styles/components/landing/landing-shell.stylex";
import { motion } from "@/styles/motion.stylex";

export function SiteFooter() {
  const { dict } = useI18n();
  return (
    <footer {...stylex.props(landing.footer, motion.enter, motion.enter6)}>
      <p>jobfitAI · {siteYear}</p>
      <nav aria-label={dict.landing.legalNav} {...stylex.props(landing.footerNav)}>
        <Link href="/privacy" {...stylex.props(landing.footerLink)}>{dict.landing.privacy}</Link>
        <Link href="/terms" {...stylex.props(landing.footerLink)}>{dict.landing.terms}</Link>
        <Link href="/contact" {...stylex.props(landing.footerLink)}>{dict.landing.contact}</Link>
      </nav>
    </footer>
  );
}
