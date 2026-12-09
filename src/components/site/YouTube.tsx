"use client";

import { useState } from "react";
import { youtubeId } from "@/lib/format";
import { IconPlay } from "../Icons";

/** Lightweight YouTube embed: shows the thumbnail and only loads the player when tapped. */
export function YouTube({ url, title = "Video" }: { url: string; title?: string }) {
  const id = youtubeId(url);
  const [play, setPlay] = useState(false);
  if (!id) return null;
  return (
    <div className="relative aspect-video overflow-hidden rounded-md bg-ink">
      {play ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      ) : (
        <button type="button" onClick={() => setPlay(true)} className="group absolute inset-0" aria-label={`Play: ${title}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" className="size-full object-cover opacity-85 transition group-hover:opacity-100" loading="lazy" />
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid size-16 place-items-center rounded-full bg-white/95 text-ink shadow-lg transition group-hover:scale-105">
              <IconPlay className="ml-1 size-7" />
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
