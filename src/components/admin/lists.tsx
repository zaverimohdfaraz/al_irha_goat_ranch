"use client";

import { useState } from "react";
import { ResourceList } from "./editor";
import { StatusBadge } from "./fields";
import { Thumb, type MediaItem } from "./media";
import { api } from "./client-api";
import { useToast } from "./Toast";
import { formatINR, youtubeId, AVAILABILITY_LABEL } from "@/lib/format";

type Base = { _id: string; status?: string };
const thumb = (m?: MediaItem | null) => (m ? <Thumb m={m} className="size-full" /> : <span className="grid size-full place-items-center text-xs text-muted">—</span>);

type GoatRow = Base & { tag: string; name: string; breed?: { name: string } | null; sex: string; saleStatus: "available" | "reserved" | "sold"; price: number | null; showPrice: boolean; images: MediaItem[]; details: unknown[] };

function SaleStatus({ goat }: { goat: GoatRow }) {
  const [value, setValue] = useState(goat.saleStatus);
  const toast = useToast();
  return (
    <select
      aria-label="Sale status"
      value={value}
      onChange={async (e) => {
        const next = e.target.value as GoatRow["saleStatus"];
        const prev = value;
        setValue(next);
        try {
          await api(`/api/admin/goats/${goat._id}`, { method: "PATCH", json: { saleStatus: next } });
          toast("success", `Marked as ${next}`);
        } catch (err) {
          setValue(prev);
          toast("error", (err as Error).message);
        }
      }}
      className="rounded-md border border-line bg-white px-2 py-1.5 text-xs font-semibold"
    >
      <option value="available">Available</option>
      <option value="reserved">Reserved</option>
      <option value="sold">Sold</option>
    </select>
  );
}

export function GoatsList() {
  return (
    <ResourceList<GoatRow>
      resource="goats"
      title="Goats"
      description="Everything listed here (when published) appears on the home page. Mark goats reserved or sold straight from this list."
      newLabel="Add goat"
      empty="No goats yet."
      row={(g) => ({
        thumb: thumb(g.images?.[0]),
        title: [g.tag && `#${g.tag.replace(/^#/, "")}`, g.name].filter(Boolean).join(" ") || "Untitled goat",
        subtitle: [g.breed?.name, g.sex === "male" ? "Male" : "Female", g.price ? `${formatINR(g.price)}${g.showPrice ? "" : " (hidden)"}` : "", g.details?.length ? `${g.details.length} details` : ""].filter(Boolean).join(" · "),
        badges: <StatusBadge status={g.saleStatus} />,
      })}
      extraActions={(g) => <SaleStatus goat={g} />}
    />
  );
}

type PageRow = Base & { title: string; slug: string; coverImage?: MediaItem | null; showInNav: boolean; noindex?: boolean };
export function PagesList() {
  return (
    <ResourceList<PageRow>
      resource="pages"
      title="Pages"
      description="About Us and any extra pages. Palai, Breeding, Breeds, Gallery and Contact have their own sections."
      newLabel="New page"
      empty="No pages yet."
      row={(p) => ({
        thumb: thumb(p.coverImage),
        title: p.title,
        subtitle: `/${p.slug}`,
        badges: (
          <>
            {p.showInNav && <span className="rounded-full bg-sand px-2 py-0.5 text-[11px] font-semibold text-muted">In menu</span>}
            {p.noindex && <span className="rounded-full bg-sand px-2 py-0.5 text-[11px] font-semibold text-muted">noindex</span>}
          </>
        ),
      })}
    />
  );
}

type BreedRow = Base & { name: string; slug: string; image?: MediaItem | null; isSpeciality: boolean; availability: string };
export function BreedsList() {
  return (
    <ResourceList<BreedRow>
      resource="breeds"
      title="Breeds"
      description="Breed pages and the breed filter on the goat listing."
      newLabel="Add breed"
      empty="No breeds yet."
      row={(b) => ({
        thumb: thumb(b.image),
        title: b.name,
        subtitle: `/breeds/${b.slug} · ${AVAILABILITY_LABEL[b.availability] ?? b.availability}`,
        badges: b.isSpeciality ? <span className="rounded-full bg-navy px-2 py-0.5 text-[11px] font-bold uppercase text-white">Speciality</span> : null,
      })}
    />
  );
}

type ServiceRow = Base & { title: string; slug: string; image?: MediaItem | null; showPricing: boolean };
export function ServicesList() {
  return (
    <ResourceList<ServiceRow>
      resource="services"
      title="Services"
      description="Slugs “palai” and “breeding” power the Palai and Breeding menu pages."
      newLabel="Add service"
      empty="No services yet."
      row={(s) => ({
        thumb: thumb(s.image),
        title: s.title,
        subtitle: s.slug === "palai" || s.slug === "breeding" ? `/${s.slug}` : `/services/${s.slug}`,
        badges: <span className="rounded-full bg-sand px-2 py-0.5 text-[11px] font-semibold text-muted">{s.showPricing ? "Price shown" : "Price hidden"}</span>,
      })}
    />
  );
}

type GalleryRow = Base & { caption: string; category: string; media?: MediaItem | null; youtubeUrl: string };
export function GalleryList() {
  return (
    <ResourceList<GalleryRow>
      resource="gallery"
      title="Gallery"
      description="Photos, short videos and YouTube links on the Gallery page."
      newLabel="Add to gallery"
      empty="The gallery is empty."
      row={(g) => {
        const yt = youtubeId(g.youtubeUrl);
        return {
          // eslint-disable-next-line @next/next/no-img-element
          thumb: g.media ? thumb(g.media) : yt ? <img src={`https://i.ytimg.com/vi/${yt}/default.jpg`} alt="" className="size-full object-cover" /> : thumb(null),
          title: g.caption || (g.media?.fileName ?? "Untitled"),
          subtitle: [g.category, g.media?.resourceType === "video" ? "Video" : yt ? "YouTube" : "Photo"].filter(Boolean).join(" · "),
        };
      }}
    />
  );
}
