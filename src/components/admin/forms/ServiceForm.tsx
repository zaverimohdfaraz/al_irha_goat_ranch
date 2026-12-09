"use client";

import { useEditor, EditorLayout } from "../editor";
import { MediaField, MediaListField, type MediaItem } from "../media";
import { MarkdownField, Section, StringList, TextArea, TextField, Toggle } from "../fields";
import { idOf, idsOf } from "../client-api";
import { SeoSection, seoBlank, type SeoValue } from "./SeoSection";
import { FaqEditor } from "./FaqEditor";
import type { Faq } from "@/lib/types";

type Service = SeoValue & { faqs: Faq[];
  title: string; slug: string; shortDescription: string; content: string; features: string[]; showPricing: boolean; priceFrom: number | null; priceTo: number | null;
  priceUnit: string; priceNote: string; image: MediaItem | null; gallery: MediaItem[]; status: "published" | "draft"; displayOrder: number; seoTitle: string; seoDescription: string;
};
const blank: Service = { title: "", slug: "", shortDescription: "", content: "", features: [], showPricing: false, priceFrom: null, priceTo: null, priceUnit: "per month", priceNote: "", image: null, gallery: [], status: "published", displayOrder: 0, ...seoBlank, faqs: [] };
const pathFor = (slug: string) => (slug === "palai" || slug === "breeding" ? `/${slug}` : `/services/${slug}`);

export function ServiceForm({ id }: { id: string | null }) {
  const ed = useEditor<Service>("services", id, blank, (v) => ({ ...v, ogImage: idOf(v.ogImage), faqs: v.faqs.filter((f) => f.question.trim()), image: idOf(v.image), gallery: idsOf(v.gallery), features: v.features.map((f) => f.trim()).filter(Boolean) }));
  const v = ed.value;
  const num = (x: string) => (x === "" ? null : Number(x));
  return (
    <EditorLayout title={id ? v.title || "Service" : "Add a service"} back={{ href: "/admin/services", label: "All services" }} editor={ed as never} name={v.title || "this service"} isNew={!id} viewHref={pathFor(v.slug)}>
      <Section title="Service">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Title" value={v.title} onChange={(x) => ed.set("title", x)} error={ed.fieldErrors.title} />
          <TextField label="URL slug" value={v.slug} onChange={(x) => ed.set("slug", x)} hint={`${pathFor(v.slug || "…")} — “palai” and “breeding” have their own menu pages`} error={ed.fieldErrors.slug} />
        </div>
        <TextArea label="Short description" value={v.shortDescription} onChange={(x) => ed.set("shortDescription", x)} rows={2} maxLength={400} />
        <MarkdownField label="Full description" value={v.content} onChange={(x) => ed.set("content", x)} />
        <StringList label="Key points" value={v.features} onChange={(x) => ed.set("features", x)} addLabel="Add point" placeholder="e.g. Daily feeding and cleaning" />
      </Section>
      <Section title="Pricing" description="Prices are hidden unless you switch them on.">
        <Toggle label="Show pricing on website" hint={v.showPricing ? "Visitors see the price range" : "Visitors see “On enquiry”"} checked={v.showPricing} onChange={(x) => ed.set("showPricing", x)} />
        <div className="grid gap-5 sm:grid-cols-3">
          <TextField label="From (₹)" type="number" prefix="₹" value={v.priceFrom} onChange={(x) => ed.set("priceFrom", num(x))} />
          <TextField label="To (₹, optional)" type="number" prefix="₹" value={v.priceTo} onChange={(x) => ed.set("priceTo", num(x))} />
          <TextField label="Unit" value={v.priceUnit} onChange={(x) => ed.set("priceUnit", x)} placeholder="per month" />
        </div>
        <TextField label="Price note" value={v.priceNote} onChange={(x) => ed.set("priceNote", x)} placeholder="e.g. Special palai priced separately" />
      </Section>
      <Section title="Images">
        <MediaField label="Header image" value={v.image} onChange={(x) => ed.set("image", x)} />
        <MediaListField label="More photos (optional)" value={v.gallery} onChange={(x) => ed.set("gallery", x)} />
      </Section>
      <FaqEditor value={v.faqs} onChange={(x) => ed.set("faqs", x)} />
      <SeoSection value={v} set={ed.set as never} errors={ed.fieldErrors} fallbackTitle={v.title} fallbackDescription={v.shortDescription} path={pathFor(v.slug)} />
    </EditorLayout>
  );
}
