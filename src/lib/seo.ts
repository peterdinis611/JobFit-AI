import type { Metadata } from "next";
import {
  absoluteUrl,
  getSiteUrl,
  siteDescription,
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
}: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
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
      locale: "en_US",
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

export function homeJsonLd() {
  const siteUrl = getSiteUrl();

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: siteName,
        url: siteUrl,
        logo: absoluteUrl("/apple-icon"),
        description: siteDescription,
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: siteName,
        url: siteUrl,
        description: siteDescription,
        inLanguage: "en",
        publisher: { "@id": `${siteUrl}/#organization` },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${siteUrl}/#app`,
        name: siteName,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url: siteUrl,
        description: siteDescription,
        image: absoluteUrl("/opengraph-image"),
        featureList: [
          "Save a resume",
          "Import or paste a job opening",
          "Read a fit score and verdict",
          "See gaps, resume edits, and a cover letter",
        ],
        publisher: { "@id": `${siteUrl}/#organization` },
      },
      {
        "@type": "HowTo",
        "@id": `${siteUrl}/#how`,
        name: "Check if a resume fits a job opening",
        description: siteDescription,
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Save the resume",
            text: "Upload once. The next opening starts from the same file.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Import or paste the opening",
            text: "Drop in a LinkedIn link or the job text and run the comparison.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Read the fit",
            text: "Get a verdict, gaps, resume edits, and a cover letter.",
          },
        ],
      },
      {
        "@type": "WebPage",
        "@id": `${siteUrl}/#webpage`,
        url: siteUrl,
        name: siteTitle,
        description: siteDescription,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: { "@id": `${siteUrl}/#app` },
        inLanguage: "en",
      },
    ],
  };
}

export function signUpJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Create a jobfitAI account",
    description: "Create a jobfitAI account, save your resume, and check the next job opening.",
    url: absoluteUrl("/sign-up"),
    isPartOf: { "@id": `${siteUrl}/#website` },
    inLanguage: "en",
  };
}
