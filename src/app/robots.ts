import type { MetadataRoute } from "next";
import { getSettings } from "@/lib/queries";
import { siteUrl } from "@/lib/seo";

// Note: robots.txt only guides crawlers — /admin is protected by authentication, not by this file.
export default async function robots(): Promise<MetadataRoute.Robots> {
  const base = siteUrl(await getSettings());
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
