"use client";

import { MediaField, type MediaItem } from "../media";
import { Section, TextArea, TextField, Toggle } from "../fields";

export type SeoValue = { seoTitle: string; seoDescription: string; ogTitle: string; ogDescription: string; ogImage: MediaItem | null; canonicalUrl: string; noindex: boolean };
export const seoBlank: SeoValue = { seoTitle: "", seoDescription: "", ogTitle: "", ogDescription: "", ogImage: null, canonicalUrl: "", noindex: false };

export function SeoSection({ value: v, set, fallbackTitle, fallbackDescription, path, errors = {} }: { value: SeoValue; set: (k: keyof SeoValue, val: never) => void; fallbackTitle: string; fallbackDescription: string; path: string; errors?: Record<string, string> }) {
  const s = set as unknown as (k: keyof SeoValue, val: unknown) => void;
  const t = v.seoTitle || fallbackTitle;
  const d = v.seoDescription || fallbackDescription;
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://your-site.com").replace(/\/$/, "");
  return (
    <Section title="Search & sharing (SEO)" description="Optional. Empty fields fall back to the title and short description.">
      <TextField label="SEO title" value={v.seoTitle} onChange={(x) => s("seoTitle", x)} maxLength={120} placeholder={fallbackTitle} hint={`${t.length} characters · about 60 fits in Google`} />
      <TextArea label="Meta description" value={v.seoDescription} onChange={(x) => s("seoDescription", x)} rows={2} maxLength={320} placeholder={fallbackDescription} hint="About 150–160 characters works best." />
      <div className="rounded-md border border-line bg-sand/50 p-4">
        <p className="text-xs text-muted">Google preview</p>
        <p className="mt-1 truncate text-[17px] text-[#1a0dab]">{t || "Page title"}</p>
        <p className="truncate text-xs text-ok">{v.canonicalUrl || base + path}</p>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{d || "Page description"}</p>
      </div>
      <details className="group rounded-md border border-line bg-white">
        <summary className="cursor-pointer select-none px-4 py-3 text-sm font-semibold">Social sharing & advanced</summary>
        <div className="space-y-5 border-t border-line p-4">
          <TextField label="Social share title" value={v.ogTitle} onChange={(x) => s("ogTitle", x)} maxLength={120} placeholder={t} />
          <TextArea label="Social share description" value={v.ogDescription} onChange={(x) => s("ogDescription", x)} rows={2} maxLength={320} placeholder={d} />
          <MediaField label="Social share image" value={v.ogImage} onChange={(x) => s("ogImage", x)} hint="Shown when the link is shared on WhatsApp, Facebook etc. 1200×630 works best." />
          <TextField label="Canonical URL override" value={v.canonicalUrl} onChange={(x) => s("canonicalUrl", x)} placeholder="Leave empty (recommended)" error={errors.canonicalUrl} hint="Only set this if the same content lives at another address." />
          <Toggle label="Hide from search engines (noindex)" hint="The page stays visible to visitors but is left out of Google and the sitemap." checked={v.noindex} onChange={(x) => s("noindex", x)} />
        </div>
      </details>
    </Section>
  );
}
