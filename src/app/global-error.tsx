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
import { styles } from "@/styles/app/global-error.stylex";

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
