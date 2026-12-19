import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/config";

// /robots.txt tells Google what to index. Private pages are left out.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/cart", "/checkout", "/order"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
