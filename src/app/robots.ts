import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/sign-up", "/llms.txt", "/llms-full.txt", "/api"],
      disallow: [
        "/dashboard",
        "/resume",
        "/analyses",
        "/onboarding",
        "/sign-in",
        "/email-preview",
        "/admin",
        "/401",
        "/404",
        "/429",
        "/500",
        "/502",
        "/503",
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
