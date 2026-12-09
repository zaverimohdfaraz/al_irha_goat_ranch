"use client";

import { useEditor, EditorLayout } from "../editor";
import { MediaField, MediaListField, type MediaItem } from "../media";
import { MarkdownField, PairsEditor, Section, TextArea, TextField, Toggle } from "../fields";
import { idOf, idsOf } from "../client-api";
import { SeoSection, seoBlank, type SeoValue } from "./SeoSection";
import { FaqEditor } from "./FaqEditor";
import type { Faq } from "@/lib/types";
import type { Pair } from "@/lib/types";

type PageT = SeoValue & { faqs: Faq[];
  title: string; slug: string; eyebrow: string; shortDescription: string; content: string; highlights: Pair[]; coverImage: MediaItem | null; images: MediaItem[]; videos: MediaItem[];
  youtubeUrl: string; showInNav: boolean; showInFooter: boolean; status: "published" | "draft"; displayOrder: number; seoTitle: string; seoDescription: string;
};
const blank: PageT = { title: "", slug: "", eyebrow: "", shortDescription: "", content: "", highlights: [], coverImage: null, images: [], videos: [], youtubeUrl: "", showInNav: false, showInFooter: true, status: "draft", displayOrder: 0, ...seoBlank, faqs: [] };

export function PageForm({ id }: { id: string | null }) {
  const ed = useEditor<PageT>("pages", id, blank, (v) => ({ ...v, ogImage: idOf(v.ogImage), faqs: v.faqs.filter((f) => f.question.trim()), coverImage: idOf(v.coverImage), images: idsOf(v.images), videos: idsOf(v.videos), highlights: v.highlights.filter((h) => h.label.trim()) }));
  const v = ed.value;
  return (
    <EditorLayout title={id ? v.title || "Page" : "New page"} back={{ href: "/admin/pages", label: "All pages" }} editor={ed as never} name={v.title || "this page"} isNew={!id} viewHref={`/${v.slug}`}>
      <Section title="Page">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Title" value={v.title} onChange={(x) => ed.set("title", x)} error={ed.fieldErrors.title} />
          <TextField label="URL slug" value={v.slug} onChange={(x) => ed.set("slug", x)} placeholder="auto from title" hint={`/${v.slug || "…"}${v.slug === "about" ? " — linked as “About Us” in the menu" : ""}`} error={ed.fieldErrors.slug} />
          <TextField label="Small label above title" value={v.eyebrow} onChange={(x) => ed.set("eyebrow", x)} placeholder="e.g. Our ranch" />
        </div>
        <TextArea label="Short description" value={v.shortDescription} onChange={(x) => ed.set("shortDescription", x)} rows={2} maxLength={400} hint="Shown under the page title." />
        <MarkdownField label="Main content" value={v.content} onChange={(x) => ed.set("content", x)} rows={16} />
        <PairsEditor label="Highlights (optional)" hint="Short facts shown in a box beside the content." value={v.highlights} onChange={(x) => ed.set("highlights", x)} addLabel="Add highlight" max={12} />
      </Section>
      <Section title="Images & videos">
        <MediaField label="Header image" value={v.coverImage} onChange={(x) => ed.set("coverImage", x)} />
        <MediaListField label="Photos" value={v.images} onChange={(x) => ed.set("images", x)} />
        <MediaListField label="Videos" accept="video" value={v.videos} onChange={(x) => ed.set("videos", x)} />
        <TextField label="YouTube video (optional)" value={v.youtubeUrl} onChange={(x) => ed.set("youtubeUrl", x)} placeholder="https://youtu.be/…" error={ed.fieldErrors.youtubeUrl} />
      </Section>
      <Section title="Menu">
        <Toggle label="Show in top menu" checked={v.showInNav} onChange={(x) => ed.set("showInNav", x)} hint="Keep the menu short — most pages belong in the footer." />
        <Toggle label="Show in footer" checked={v.showInFooter} onChange={(x) => ed.set("showInFooter", x)} />
      </Section>
      <FaqEditor value={v.faqs} onChange={(x) => ed.set("faqs", x)} />
      <SeoSection value={v} set={ed.set as never} errors={ed.fieldErrors} fallbackTitle={v.title} fallbackDescription={v.shortDescription} path={`/${v.slug}`} />
    </EditorLayout>
  );
}
