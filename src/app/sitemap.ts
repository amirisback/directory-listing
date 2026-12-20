import type { MetadataRoute } from "next";
import { INITIAL_LISTINGS } from "@/lib/listing-data";
import { seoConfig } from "@/lib/seo";

const staticRoutes = ["", "/listing", "/pasang-listing", "/tersimpan"];

export default function sitemap(): MetadataRoute.Sitemap {
  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${seoConfig.siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/listing" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/listing" ? 0.9 : 0.7,
  }));

  const listingEntries: MetadataRoute.Sitemap = INITIAL_LISTINGS.map(
    (item) => ({
      url: `${seoConfig.siteUrl}/listing/${item.slug}`,
      lastModified: new Date(item.createdAt),
      changeFrequency: "weekly",
      priority: item.isFeatured ? 0.85 : 0.75,
    })
  );

  return [...staticEntries, ...listingEntries];
}
