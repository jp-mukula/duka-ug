import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/config";
import { getCategories, getProducts } from "@/lib/data";

// /sitemap.xml lists every page Google should find: the home page,
// each category and each product. It updates when products change.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  return [
    { url: siteUrl, changeFrequency: "daily", priority: 1 },
    ...categories.map((c) => ({
      url: `${siteUrl}/category/${c.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...products.map((p) => ({
      url: `${siteUrl}/product/${p.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
