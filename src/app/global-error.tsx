"use client";

import * as stylex from "@stylexjs/stylex";
import { useEffect, useSyncExternalStore, useTransition } from "react";
import { defaultLocale, fill, isLocale, LOCALE_COOKIE, type Locale } from "@/lib/i18n/config";

function cookieLocale(): Locale {
  const stored = document.cookie
    .split("; ")
    .find((part) => part.startsWith(`${LOCALE_COOKIE}=`))
    ?.slice(LOCALE_COOKIE.length + 1);
  return isLocale(stored) ? stored : defaultLocale;
}

function subscribeLocale() {
  return () => {};
}
import { getDictionary } from "@/lib/i18n/dictionary";
import "./globals.css";
import { color, radius } from "@/styles/tokens.stylex";

const styles = stylex.create({
  body: {
    minHeight: "100%",
    backgroundColor: color.background,
    fontFamily: 'var(--font-sans)',
    color: color.foreground,
    WebkitFontSmoothing: "antialiased",
    MozOsxFontSmoothing: "grayscale",
  },
  page: {
    display: "grid",
    minHeight: "100svh",
    placeItems: "center",
    paddingInline: "1rem",
    paddingBlock: "2.5rem",
  },
  card: {
    width: "100%",
    maxWidth: "32rem",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: {
      default: "1.5rem",
      "@media (min-width: 768px)": "2rem",
    },
  },
  kicker: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  title: {
    marginTop: "0.5rem",
    fontSize: "1.875rem",
    fontWeight: 600,
    letterSpacing: "-0.04em",
  },
  copy: {
    marginTop: "0.75rem",
    fontSize: "0.875rem",
    lineHeight: 1.625,
    color: color.mutedForeground,
  },
  digest: {
    marginTop: "0.75rem",
    fontSize: "0.75rem",
    color: color.mutedForeground,
  },
  button: {
    marginTop: "1.5rem",
    display: "inline-flex",
    height: "2.75rem",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.xl,
    backgroundColor: color.primary,
    paddingInline: "1rem",
    fontSize: "0.875rem",
    fontWeight: 500,
    color: color.primaryForeground,
    borderWidth: 0,
    ":disabled": {
      opacity: 0.5,
    },
  },
});

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const locale = useSyncExternalStore(subscribeLocale, cookieLocale, () => defaultLocale);
  const dict = getDictionary(locale);
  const digest =
    error && typeof error === "object" && "digest" in error
      ? String((error as { digest?: unknown }).digest ?? "")
      : "";

  useEffect(() => {
    console.error(error);
  }, [error]);

  useEffect(() => {
    document.documentElement.lang = locale;
    const stored = window.localStorage.getItem("theme");
    const dark =
      stored === "dark" ||
      (stored !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
  }, [locale]);

  return (
    <html lang={locale}>
      <body {...stylex.props(styles.body)}>
        <title>{dict.extra.errorMeta} · jobfitAI</title>
        <div {...stylex.props(styles.page)}>
          <div {...stylex.props(styles.card)}>
            <p {...stylex.props(styles.kicker)}>500</p>
            <h1 {...stylex.props(styles.title)}>{dict.extra.errorTitle}</h1>
            <p {...stylex.props(styles.copy)}>
              {dict.extra.errorCopy}
            </p>
            {digest ? (
              <p {...stylex.props(styles.digest)}>{fill(dict.extra.reference, { digest })}</p>
            ) : null}
            <button
              type="button"
              disabled={pending}
              onClick={() => startTransition(() => retry())}
              {...stylex.props(styles.button)}
            >
              {pending ? dict.extra.tryingAgain : dict.common.tryAgain}
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
