"use client";

import { useEffect, useState } from "react";
import { useEditor, EditorLayout } from "../editor";
import { MediaField, MediaListField, type MediaItem } from "../media";
import { PairsEditor, Section, Segmented, SelectField, TextArea, TextField, Toggle } from "../fields";
import { api, idOf, idsOf } from "../client-api";
import { formatINR } from "@/lib/format";
import type { Pair } from "@/lib/types";

type Goat = {
  tag: string;
  name: string;
  breed: { _id: string; name: string } | string | null;
  sex: "male" | "female";
  saleStatus: "available" | "reserved" | "sold";
  price: number | null;
  showPrice: boolean;
  images: MediaItem[];
  video: MediaItem | null;
  details: Pair[];
  notes: string;
  status: "published" | "draft";
  displayOrder: number;
};

const blank: Goat = { tag: "", name: "", breed: null, sex: "male", saleStatus: "available", price: null, showPrice: false, images: [], video: null, details: [], notes: "", status: "published", displayOrder: 0 };

// Quick-add chips under "+ Add detail" — nothing is shown on the website unless it is added.
const DETAIL_SUGGESTIONS = ["Age", "Weight", "Height", "Born", "Teeth", "Colour", "Vaccinated", "Line / Bloodline", "Sire", "Dam"];

export function GoatForm({ id }: { id: string | null }) {
  const ed = useEditor<Goat>("goats", id, blank, (v) => ({
    ...v,
    breed: idOf(v.breed),
    images: idsOf(v.images),
    video: idOf(v.video),
    price: v.price === null || (v.price as unknown) === "" ? null : Number(v.price),
    details: v.details.filter((d) => d.label.trim()),
  }));
  const [breeds, setBreeds] = useState<{ _id: string; name: string }[]>([]);
  useEffect(() => {
    api<{ items: { _id: string; name: string }[] }>("/api/admin/breeds").then((d) => setBreeds(d.items)).catch(() => {});
  }, []);

  const v = ed.value;
  const label = [v.tag && `#${v.tag.replace(/^#/, "")}`, v.name].filter(Boolean).join(" ") || "New goat";

  return (
    <EditorLayout title={id ? label : "Add a goat"} back={{ href: "/admin/goats", label: "All goats" }} editor={ed as never} name={label} isNew={!id} viewHref="/#goats">
      <Section title="Photos & video" description="The first photo is the cover. Add as many angles as you like.">
        <MediaListField label="Photos" value={v.images} onChange={(x) => ed.set("images", x)} />
        <MediaField label="Video (optional)" accept="video" value={v.video} onChange={(x) => ed.set("video", x)} hint="Visitors can switch between photos and the video on the goat card." />
      </Section>

      <Section title="Basics">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Tag number" value={v.tag} onChange={(x) => ed.set("tag", x)} placeholder="e.g. 12" maxLength={30} hint="Shown as #12 on the card." error={ed.fieldErrors.tag} />
          <TextField label="Name (optional)" value={v.name} onChange={(x) => ed.set("name", x)} placeholder="e.g. Sultan" maxLength={80} />
          <SelectField
            label="Breed"
            value={(idOf(v.breed) ?? "") as string}
            onChange={(x) => ed.set("breed", x || null)}
            options={[{ value: "", label: "— Not set —" }, ...breeds.map((b) => ({ value: b._id, label: b.name }))]}
            hint={breeds.length ? undefined : "Add breeds under Breeds first."}
          />
          <Segmented label="Sex" value={v.sex} onChange={(x) => ed.set("sex", x)} options={[{ value: "male", label: "Male" }, { value: "female", label: "Female" }]} />
        </div>
        <Segmented
          label="Sale status"
          value={v.saleStatus}
          onChange={(x) => ed.set("saleStatus", x)}
          options={[{ value: "available", label: "Available" }, { value: "reserved", label: "Reserved" }, { value: "sold", label: "Sold" }]}
        />
      </Section>

      <Section title="Price">
        <div className="grid items-end gap-5 sm:grid-cols-2">
          <TextField label="Price (₹)" type="number" prefix="₹" value={v.price} onChange={(x) => ed.set("price", x === "" ? null : Number(x))} placeholder="150000" hint={v.price ? formatINR(v.price) : undefined} />
          <div className="pb-2">
            <Toggle label="Show price on website" hint={v.showPrice ? "Visitors see the price" : "Visitors see “Price on enquiry”"} checked={v.showPrice} onChange={(x) => ed.set("showPrice", x)} />
          </div>
        </div>
      </Section>

      <Section title="Details" description="Only the details you add here appear on the goat's card.">
        <PairsEditor
          label="Goat details"
          value={v.details}
          onChange={(x) => ed.set("details", x)}
          suggestions={DETAIL_SUGGESTIONS}
          addLabel="Add detail"
          labelPlaceholder="Detail (e.g. Age)"
          valuePlaceholder="Value (e.g. 16 months)"
        />
        <TextArea label="Notes" value={v.notes} onChange={(x) => ed.set("notes", x)} rows={4} maxLength={2000} placeholder="e.g. Pure J.K line Saanen, fully vaccinated, 30 inch height" />
      </Section>
    </EditorLayout>
  );
}
