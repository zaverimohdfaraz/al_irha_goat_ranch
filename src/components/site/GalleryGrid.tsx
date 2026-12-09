"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { GalleryDTO } from "@/lib/types";
import { videoPoster, youtubeId } from "@/lib/format";
import { IconChevron, IconClose, IconPlay } from "../Icons";
import { YouTube } from "./YouTube";

export function GalleryGrid({ items }: { items: GalleryDTO[] }) {
  const categories = useMemo(() => ["All", ...Array.from(new Set(items.map((i) => i.category).filter(Boolean)))], [items]);
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const shown = cat === "All" ? items : items.filter((i) => i.category === cat);

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + shown.length) % shown.length)), [shown.length]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, close, step]);

  if (!items.length) return <p className="text-muted">Photos and videos will appear here soon.</p>;
  const current = open !== null ? shown[open] : null;

  return (
    <>
      {categories.length > 2 && (
        <div role="tablist" aria-label="Gallery categories" className="mb-8 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button key={c} type="button" role="tab" aria-selected={cat === c} className="tab-display !text-sm" onClick={() => setCat(c)}>
              {c}
            </button>
          ))}
        </div>
      )}

      <ul className="columns-2 gap-3 sm:gap-4 md:columns-3">
        {shown.map((g, i) => {
          const yt = g.youtubeUrl ? youtubeId(g.youtubeUrl) : null;
          const m = g.media;
          return (
            <li key={g._id} className="mb-3 break-inside-avoid sm:mb-4">
              <button type="button" onClick={() => setOpen(i)} className="group relative block w-full overflow-hidden rounded-md bg-sand text-left" aria-label={`Open ${g.caption || "item"}`}>
                {m?.resourceType === "video" ? (
                  <video src={m.url} poster={videoPoster(m.url)} muted loop autoPlay playsInline preload="metadata" className="w-full" style={{ aspectRatio: m.width && m.height ? `${m.width}/${m.height}` : "4/5" }} />
                ) : m ? (
                  <Image src={m.url} alt={m.alt || g.caption} width={m.width || 800} height={m.height || 1000} sizes="(min-width:768px) 33vw, 50vw" className="h-auto w-full transition duration-500 group-hover:scale-[1.03]" />
                ) : yt ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`https://i.ytimg.com/vi/${yt}/hqdefault.jpg`} alt={g.caption} className="aspect-video w-full object-cover" loading="lazy" />
                ) : null}
                {(m?.resourceType === "video" || yt) && (
                  <span className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white/90 text-ink">
                    <IconPlay className="ml-0.5 size-4" />
                  </span>
                )}
                {g.caption && (
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/75 to-transparent px-3 pb-2.5 pt-8 text-sm font-medium text-white">{g.caption}</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {current && (
        <div role="dialog" aria-modal="true" aria-label={current.caption || "Gallery item"} className="fixed inset-0 z-[70] flex flex-col bg-ink/95 text-white" onClick={close}>
          <div className="flex items-center justify-between p-4">
            <p className="font-type text-sm text-white/80">
              {(open ?? 0) + 1} / {shown.length}
              {current.caption && <span className="ml-3 text-white">{current.caption}</span>}
            </p>
            <button type="button" onClick={close} aria-label="Close" className="grid size-10 place-items-center rounded-full border border-white/30">
              <IconClose />
            </button>
          </div>
          <div className="relative flex flex-1 items-center justify-center px-4 pb-6" onClick={(e) => e.stopPropagation()}>
            {current.media?.resourceType === "video" ? (
              <video key={current._id} src={current.media.url} controls autoPlay playsInline className="max-h-[80svh] max-w-full rounded" />
            ) : current.media ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={current.media.url} alt={current.media.alt || current.caption} className="max-h-[80svh] max-w-full rounded object-contain" />
            ) : current.youtubeUrl ? (
              <div className="w-full max-w-4xl">
                <YouTube url={current.youtubeUrl} title={current.caption} />
              </div>
            ) : null}
            {shown.length > 1 && (
              <>
                <button type="button" onClick={() => step(-1)} aria-label="Previous" className="absolute left-3 grid size-11 place-items-center rounded-full bg-white/90 text-ink">
                  <IconChevron dir="left" className="size-5" />
                </button>
                <button type="button" onClick={() => step(1)} aria-label="Next" className="absolute right-3 grid size-11 place-items-center rounded-full bg-white/90 text-ink">
                  <IconChevron className="size-5" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
