"use client";

import { useEditor, EditorLayout } from "../editor";
import { MediaField, type MediaItem } from "../media";
import { Section, Segmented, TextField } from "../fields";
import { idOf } from "../client-api";
import { YouTube } from "@/components/site/YouTube";
import { useState } from "react";

type G = { media: MediaItem | null; youtubeUrl: string; caption: string; category: string; status: "published" | "draft"; displayOrder: number };
const blank: G = { media: null, youtubeUrl: "", caption: "", category: "Goats", status: "published", displayOrder: 0 };

export function GalleryForm({ id }: { id: string | null }) {
  const ed = useEditor<G>("gallery", id, blank, (v) => ({ ...v, media: idOf(v.media) }));
  const v = ed.value;
  const [kind, setKind] = useState<"file" | "youtube">(v.youtubeUrl && !v.media ? "youtube" : "file");
  return (
    <EditorLayout title={id ? v.caption || "Gallery item" : "Add to gallery"} back={{ href: "/admin/gallery", label: "Gallery" }} editor={ed as never} name={v.caption || "this item"} isNew={!id} viewHref="/gallery">
      <Section title="Item">
        <Segmented label="Type" value={kind} onChange={setKind} options={[{ value: "file", label: "Photo / video" }, { value: "youtube", label: "YouTube link" }]} />
        {kind === "file" ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <MediaField label="Photo" value={v.media?.resourceType === "video" ? null : v.media} onChange={(x) => ed.set("media", x)} />
            <MediaField label="…or video" accept="video" value={v.media?.resourceType === "video" ? v.media : null} onChange={(x) => ed.set("media", x)} />
          </div>
        ) : (
          <>
            <TextField label="YouTube link" value={v.youtubeUrl} onChange={(x) => ed.set("youtubeUrl", x)} placeholder="https://youtu.be/…" error={ed.fieldErrors.youtubeUrl} />
            {v.youtubeUrl && <div className="max-w-md"><YouTube url={v.youtubeUrl} /></div>}
          </>
        )}
        {ed.fieldErrors.media && <p className="text-sm font-medium text-sold">{ed.fieldErrors.media}</p>}
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Caption" value={v.caption} onChange={(x) => ed.set("caption", x)} maxLength={200} />
          <TextField label="Category" value={v.category} onChange={(x) => ed.set("category", x)} placeholder="Goats, Farm, Videos…" hint="Visitors can filter the gallery by category." />
        </div>
      </Section>
    </EditorLayout>
  );
}
