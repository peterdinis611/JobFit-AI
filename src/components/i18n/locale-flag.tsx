import * as stylex from "@stylexjs/stylex";
import type { Locale } from "@/lib/i18n/config";
import { styles } from "@/styles/components/i18n/locale-flag.stylex";

export function LocaleFlag({
  locale,
  size = "md",
}: {
  locale: Locale;
  size?: "sm" | "md";
}) {
  return (
    <span
      aria-hidden="true"
      {...stylex.props(styles.frame, size === "sm" ? styles.sm : styles.md)}
    >
      {locale === "en" ? <EnglishFlag /> : locale === "sk" ? <SlovakFlag /> : <CzechFlag />}
    </span>
  );
}

function EnglishFlag() {
  return (
    <svg viewBox="0 0 60 40" focusable="false" aria-hidden="true" {...stylex.props(styles.svg)}>
      <rect width="60" height="40" fill="#012169" />
      <path d="M0 0 60 40M60 0 0 40" stroke="#fff" strokeWidth="8" />
      <path d="M0 0 60 40" stroke="#C8102E" strokeWidth="3.2" />
      <path d="M60 0 0 40" stroke="#C8102E" strokeWidth="3.2" />
      <path d="M30 0v40M0 20h60" stroke="#fff" strokeWidth="13" />
      <path d="M30 0v40M0 20h60" stroke="#C8102E" strokeWidth="7.5" />
    </svg>
  );
}

function SlovakFlag() {
  return (
    <svg viewBox="0 0 60 40" focusable="false" aria-hidden="true" {...stylex.props(styles.svg)}>
      <rect width="60" height="40" fill="#fff" />
      <rect y="13.34" width="60" height="13.33" fill="#0B4EA2" />
      <rect y="26.67" width="60" height="13.33" fill="#EE1C25" />
      <path
        d="M11.2 8.2h11.4c.2 8.6-1.4 15.4-5.7 20.4-4.3-5-5.9-11.8-5.7-20.4Z"
        fill="#EE1C25"
        stroke="#fff"
        strokeWidth="1.1"
      />
      <path
        d="M16.9 12.1v12.4M13.6 15.2h6.6M14.4 19.6h5"
        stroke="#fff"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path d="M14.2 25.4c1.6-1.7 3.8-1.7 5.4 0" stroke="#0B4EA2" strokeWidth="1.3" fill="none" />
    </svg>
  );
}

function CzechFlag() {
  return (
    <svg viewBox="0 0 60 40" focusable="false" aria-hidden="true" {...stylex.props(styles.svg)}>
      <rect width="60" height="20" fill="#fff" />
      <rect y="20" width="60" height="20" fill="#D7141A" />
      <path d="M0 0 30 20 0 40Z" fill="#11457E" />
    </svg>
  );
}
