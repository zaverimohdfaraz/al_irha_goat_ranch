import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getBreeds, getGallery, getPages, getServices, getSettings, getHome } from "@/lib/queries";
import { absolute, siteUrl } from "@/lib/seo";

// Only published, non-trashed, indexable pages. Canonical overrides are left out (their canonical lives elsewhere).
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection(); // build at request time, not during `next build` (data is cached in lib/queries.ts)
  const [settings, pages, services, breeds, gallery, home] = await Promise.all([getSettings(), getPages(), getServices(), getBreeds(), getGallery(), getHome()]);
  const base = siteUrl(settings);
  const date = (d?: string) => (d ? new Date(d) : undefined);
  const indexable = <T extends { noindex: boolean; canonicalUrl: string }>(x: T) => !x.noindex && !x.canonicalUrl;
  const img = (urls: (string | undefined)[]) => urls.filter(Boolean).map((u) => absolute(settings, u!));
  const updated = (d: unknown) => date((d as { updatedAt?: string }).updatedAt);

  const entries: MetadataRoute.Sitemap = [
    { url: base, lastModified: updated(home), images: img([home.heroImage?.url]) },
    { url: `${base}/contact`, lastModified: updated(settings) },
  ];
  if (breeds.length) entries.push({ url: `${base}/breeds`, lastModified: breeds.map((b) => updated(b)).filter(Boolean).sort().pop() });
  if (gallery.length)
    entries.push({ url: `${base}/gallery`, images: img(gallery.filter((g) => g.media?.resourceType === "image").map((g) => g.media?.url)) });

  for (const p of pages.filter(indexable)) entries.push({ url: `${base}/${p.slug}`, lastModified: updated(p), images: img([p.coverImage?.url]) });
  for (const s of services.filter(indexable)) {
    const path = s.slug === "palai" || s.slug === "breeding" ? `/${s.slug}` : `/services/${s.slug}`;
    entries.push({ url: base + path, lastModified: updated(s), images: img([s.image?.url]) });
  }
  for (const b of breeds.filter(indexable)) entries.push({ url: `${base}/breeds/${b.slug}`, lastModified: updated(b), images: img([b.image?.url]) });
  return entries;
}
