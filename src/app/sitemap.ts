import type { MetadataRoute } from "next";
import { absoluteUrl, siteUpdated } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(`${siteUpdated}T00:00:00.000Z`);

  return [
    {
      url: absoluteUrl("/"),
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl("/sign-up"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}
