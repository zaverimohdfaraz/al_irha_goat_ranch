"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { GoatDTO } from "@/lib/types";
import { formatINR, goatLabel, waLink } from "@/lib/format";
import { IconChevron, IconPlay, IconWhatsApp } from "../Icons";

const STAMP: Record<GoatDTO["saleStatus"], { label: string; cls: string }> = {
  available: { label: "Available", cls: "text-navy border-navy" },
  reserved: { label: "Reserved", cls: "text-reserved border-reserved" },
  sold: { label: "Sold", cls: "text-sold border-sold" },
};

export function GoatCard({ goat, whatsapp, template, priority }: { goat: GoatDTO; whatsapp: string; template: string; priority?: boolean }) {
  const [index, setIndex] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const images = goat.images.filter((m) => m.resourceType === "image");
  const label = goatLabel(goat);
  const stamp = STAMP[goat.saleStatus];
  const message = (template || "Hi, I'm interested in {goat}.").replace("{goat}", `${label}${goat.breed ? ` (${goat.breed.name})` : ""}`);
  const enquire = waLink(whatsapp, message);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  return (
    <article className="rivet-card flex flex-col">
      <span className="rivet left-1.5 top-1.5" />
      <span className="rivet right-1.5 top-1.5" />
      <span className="rivet bottom-1.5 left-1.5" />
      <span className="rivet bottom-1.5 right-1.5" />

      <div className="relative m-3 mb-0 aspect-[4/3] overflow-hidden bg-sand">
        {showVideo && goat.video ? (
          <video src={goat.video.url} controls autoPlay playsInline className="size-full bg-ink object-contain" />
        ) : images.length ? (
          <div
            ref={track}
            onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
            className="flex size-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {images.map((m, i) => (
              <div key={m._id} className="relative size-full shrink-0 snap-center">
                <Image src={m.url} alt={m.alt || `${label} photo ${i + 1}`} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover object-[50%_25%]" priority={priority && i === 0} />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid size-full place-items-center font-type text-muted">Photo coming soon</div>
        )}

        {goat.tag && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-2.5 py-0.5 text-sm font-bold">
            <span className="size-1.5 rounded-full bg-ink" />#{goat.tag.replace(/^#/, "")}
          </span>
        )}
        <span className={`absolute right-2 top-2 rotate-[-4deg] border-2 bg-white/95 px-2.5 py-0.5 font-type text-[15px] uppercase tracking-wider ${stamp.cls}`}>{stamp.label}</span>

        {images.length > 1 && !showVideo && (
          <>
            <button type="button" onClick={() => go(Math.max(0, index - 1))} aria-label="Previous photo" className="absolute left-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow disabled:opacity-0" disabled={index === 0}>
              <IconChevron dir="left" />
            </button>
            <button type="button" onClick={() => go(Math.min(images.length - 1, index + 1))} aria-label="Next photo" className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow disabled:opacity-0" disabled={index === images.length - 1}>
              <IconChevron />
            </button>
            <div className="absolute inset-x-0 bottom-2 flex justify-center gap-1.5">
              {images.map((m, i) => (
                <span key={m._id} className={`h-1.5 rounded-full transition-all ${i === index ? "w-4 bg-white" : "w-1.5 bg-white/60"}`} />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 font-display text-[22px] leading-tight">{label}</h3>
          <p className="max-w-[45%] pt-1 text-right text-[17px] font-bold">
            {goat.showPrice && goat.price ? formatINR(goat.price) : <span className="font-type text-sm font-normal text-muted">Price on enquiry</span>}
          </p>
        </div>
        <p className="mt-1 text-[15px] text-muted">{[goat.breed?.name, goat.sex === "male" ? "Male" : "Female"].filter(Boolean).join(" · ")}</p>

        {goat.details.length > 0 && (
          <dl className="mt-4 grid grid-cols-3 gap-x-3 gap-y-3 border-y border-dashed border-ink/30 py-3">
            {goat.details.map((d, i) => (
              <div key={`${d.label}-${i}`} className="min-w-0">
                <dt className="text-xs text-muted">{d.label}</dt>
                <dd className="truncate text-[15px] font-semibold" title={d.value}>{d.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {goat.notes && <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-ink/85">{goat.notes}</p>}

        <div className="mt-auto flex gap-2 pt-5">
          {goat.video && (
            <button type="button" onClick={() => setShowVideo((v) => !v)} className="btn-outline !px-3" aria-pressed={showVideo}>
              <IconPlay className="size-4" /> {showVideo ? "Photos" : "Video"}
            </button>
          )}
          {goat.saleStatus === "sold" ? (
            <span className="btn flex-1 cursor-default border-2 border-dashed border-ink/40 text-muted">Sold</span>
          ) : enquire ? (
            <a href={enquire} target="_blank" rel="noopener noreferrer" className="btn-ink flex-1">
              <IconWhatsApp /> Enquire
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
