import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    {
      url: SITE.url,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 1,
      images: [`${SITE.url}/opengraph-image`],
    },
    {
      url: `${SITE.url}/directory`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
      images: [`${SITE.url}/directory/opengraph-image`],
    },
    {
      url: `${SITE.url}/gallery`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];
}
