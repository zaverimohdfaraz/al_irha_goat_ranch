import type { Metadata } from "next";
import type { MediaDTO, SeoDTO, SettingsDTO } from "./types";

export function siteUrl(s: Pick<SettingsDTO, "siteUrl">) {
  return (s.siteUrl || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}

export function absolute(s: Pick<SettingsDTO, "siteUrl">, pathOrUrl: string) {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return siteUrl(s) + (pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`);
}

/** Builds per-page metadata from CMS fields, falling back to the page's own title/description. */
export function pageMetadata(
  settings: SettingsDTO,
  opts: { path: string; title: string; description?: string; image?: MediaDTO | null; seo?: Partial<SeoDTO>; type?: "website" | "article" }
): Metadata {
  const seo = opts.seo ?? {};
  const title = seo.seoTitle || opts.title;
  const description = seo.seoDescription || opts.description || settings.seoDefaultDescription;
  const img = seo.ogImage ?? (opts.image?.resourceType === "image" ? opts.image : null) ?? settings.ogImage;
  const canonical = seo.canonicalUrl || absolute(settings, opts.path);
  return {
    title,
    description,
    alternates: { canonical },
    robots: seo.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: opts.type ?? "website",
      url: canonical,
      siteName: settings.siteName,
      locale: "en_IN",
      title: seo.ogTitle || title,
      description: seo.ogDescription || description,
      images: img ? [{ url: absolute(settings, img.url), width: img.width || undefined, height: img.height || undefined, alt: img.alt || title }] : undefined,
    },
    twitter: { card: img ? "summary_large_image" : "summary", title: seo.ogTitle || title, description: seo.ogDescription || description },
  };
}
