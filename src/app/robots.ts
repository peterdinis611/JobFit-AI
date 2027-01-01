import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/sign-up", "/privacy", "/terms", "/contact", "/llms.txt", "/llms-full.txt"],
        disallow: [
          "/dashboard",
          "/pipeline",
          "/resume",
          "/analyses",
          "/settings",
          "/onboarding",
          "/sign-in",
          "/forgot-password",
          "/reset-password",
          "/auth/",
          "/api",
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
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
