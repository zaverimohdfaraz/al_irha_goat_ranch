"use client";

import { useEditor, EditorLayout } from "../editor";
import { MediaField, MediaListField, type MediaItem } from "../media";
import { MarkdownField, PairsEditor, Section, SelectField, TextArea, TextField, Toggle } from "../fields";
import { idOf, idsOf } from "../client-api";
import { SeoSection, seoBlank, type SeoValue } from "./SeoSection";
import { FaqEditor } from "./FaqEditor";
import type { Faq } from "@/lib/types";
import type { Pair } from "@/lib/types";

type Breed = SeoValue & { faqs: Faq[];
  name: string; slug: string; origin: string; shortDescription: string; content: string; isSpeciality: boolean;
  availability: "available" | "limited" | "on-request" | "unavailable"; traits: Pair[]; image: MediaItem | null; gallery: MediaItem[];
  status: "published" | "draft"; displayOrder: number; seoTitle: string; seoDescription: string;
};
const blank: Breed = { name: "", slug: "", origin: "", shortDescription: "", content: "", isSpeciality: false, availability: "on-request", traits: [], image: null, gallery: [], status: "published", displayOrder: 0, ...seoBlank, faqs: [] };

export function BreedForm({ id }: { id: string | null }) {
  const ed = useEditor<Breed>("breeds", id, blank, (v) => ({ ...v, ogImage: idOf(v.ogImage), faqs: v.faqs.filter((f) => f.question.trim()), image: idOf(v.image), gallery: idsOf(v.gallery), traits: v.traits.filter((t) => t.label.trim()) }));
  const v = ed.value;
  return (
    <EditorLayout title={id ? v.name || "Breed" : "Add a breed"} back={{ href: "/admin/breeds", label: "All breeds" }} editor={ed as never} name={v.name || "this breed"} isNew={!id} viewHref={`/breeds/${v.slug}`}>
      <Section title="Breed">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Name" value={v.name} onChange={(x) => ed.set("name", x)} error={ed.fieldErrors.name} />
          <TextField label="Origin" value={v.origin} onChange={(x) => ed.set("origin", x)} placeholder="e.g. Switzerland" />
          <SelectField
            label="Availability at the ranch"
            value={v.availability}
            onChange={(x) => ed.set("availability", x)}
            options={[{ value: "available", label: "Available" }, { value: "limited", label: "Limited" }, { value: "on-request", label: "On request" }, { value: "unavailable", label: "Not available now" }]}
          />
          <TextField label="URL slug" value={v.slug} onChange={(x) => ed.set("slug", x)} placeholder="auto from name" hint={`/breeds/${v.slug || "…"}`} error={ed.fieldErrors.slug} />
        </div>
        <Toggle label="Our speciality" hint="Speciality breeds get large cards at the top of the Breeds page." checked={v.isSpeciality} onChange={(x) => ed.set("isSpeciality", x)} />
        <TextArea label="Short description" value={v.shortDescription} onChange={(x) => ed.set("shortDescription", x)} rows={2} maxLength={400} />
        <MarkdownField label="Full description" value={v.content} onChange={(x) => ed.set("content", x)} />
      </Section>
      <Section title="Traits" description="Shown in the side box on the breed page.">
        <PairsEditor label="Traits" value={v.traits} onChange={(x) => ed.set("traits", x)} suggestions={["Coat", "Build", "Temperament", "Average weight", "Purpose"]} addLabel="Add trait" />
      </Section>
      <Section title="Images">
        <MediaField label="Main image" value={v.image} onChange={(x) => ed.set("image", x)} />
        <MediaListField label="More photos (optional)" value={v.gallery} onChange={(x) => ed.set("gallery", x)} />
      </Section>
      <FaqEditor value={v.faqs} onChange={(x) => ed.set("faqs", x)} />
      <SeoSection value={v} set={ed.set as never} errors={ed.fieldErrors} fallbackTitle={v.name} fallbackDescription={v.shortDescription} path={`/breeds/${v.slug}`} />
    </EditorLayout>
  );
}
