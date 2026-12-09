import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getSettings } from "@/lib/queries";
import { siteUrl } from "@/lib/seo";

// Note: robots.txt only guides crawlers — /admin is protected by authentication, not by this file.
export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection(); // build at request time, not during `next build` (data is cached in lib/queries.ts)
  const base = siteUrl(await getSettings());
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
