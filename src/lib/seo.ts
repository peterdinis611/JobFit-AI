import type { Metadata } from "next";
import { defaultLocale, localeTags, ogLocales, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import {
  absoluteUrl,
  getSiteUrl,
  siteKeywords,
  siteName,
  siteTitle,
} from "@/lib/site";

const indexRobots = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    "max-image-preview": "large" as const,
    "max-snippet": -1,
    "max-video-preview": -1,
  },
};

const privateRobots = {
  index: false,
  follow: false,
  nocache: true,
  googleBot: {
    index: false,
    follow: false,
    noimageindex: true,
  },
};

export function serializeJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function publicPageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  locale = defaultLocale,
}: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  locale?: Locale;
}): Metadata {
  const url = absoluteUrl(path);
  const socialTitle = absoluteTitle ? title : `${title} · ${siteName}`;
  const image = {
    url: "/opengraph-image",
    width: 1200,
    height: 630,
    alt: siteTitle,
  };

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords: siteKeywords,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: "website",
      locale: ogLocales[locale],
      url,
      siteName,
      title: socialTitle,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [{ ...image, url: "/twitter-image" }],
    },
    robots: indexRobots,
  };
}

export function privatePageMetadata({
  title,
  description,
}: {
  title: string;
  description: string;
}): Metadata {
  return {
    title,
    description,
    robots: privateRobots,
  };
}

export function siteVerification(): Metadata["verification"] | undefined {
  const google = process.env.GOOGLE_SITE_VERIFICATION?.trim();
  const yandex = process.env.YANDEX_SITE_VERIFICATION?.trim();
  const bing = process.env.BING_SITE_VERIFICATION?.trim();
  if (!google && !yandex && !bing) return undefined;

  return {
    ...(google ? { google } : {}),
    ...(yandex ? { yandex } : {}),
    ...(bing ? { other: { "msvalidate.01": bing } } : {}),
  };
}

export function homeJsonLd(locale: Locale = defaultLocale) {
  const siteUrl = getSiteUrl();
  const dict = getDictionary(locale);
  const language = localeTags[locale];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: siteName,
        url: siteUrl,
        logo: absoluteUrl("/apple-icon"),
        description: dict.meta.description,
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: siteName,
        url: siteUrl,
        description: dict.meta.description,
        inLanguage: language,
        publisher: { "@id": `${siteUrl}/#organization` },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${siteUrl}/#app`,
        name: siteName,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url: siteUrl,
        description: dict.meta.description,
        image: absoluteUrl("/opengraph-image"),
        featureList: [
          dict.onboarding.saveResume,
          dict.match.pastePlaceholder,
          dict.dashboard.average,
          dict.onboarding.checkHint,
        ],
        publisher: { "@id": `${siteUrl}/#organization` },
      },
      {
        "@type": "HowTo",
        "@id": `${siteUrl}/#how`,
        name: dict.meta.title,
        description: dict.meta.description,
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: dict.onboarding.saveResume,
            text: dict.onboarding.saveHint,
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: dict.match.import,
            text: dict.dashboard.jobReady,
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: dict.landing.sample,
            text: dict.landing.sampleHint,
          },
        ],
      },
      {
        "@type": "WebPage",
        "@id": `${siteUrl}/#webpage`,
        url: siteUrl,
        name: dict.meta.title,
        description: dict.meta.description,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: { "@id": `${siteUrl}/#app` },
        inLanguage: language,
      },
    ],
  };
}

export function signUpJsonLd(locale: Locale = defaultLocale) {
  const siteUrl = getSiteUrl();
  const dict = getDictionary(locale);
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: dict.auth.signUpMetaTitle,
    description: dict.auth.signUpMeta,
    url: absoluteUrl("/sign-up"),
    isPartOf: { "@id": `${siteUrl}/#website` },
    inLanguage: localeTags[locale],
  };
}
