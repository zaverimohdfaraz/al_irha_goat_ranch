"use client";

import { useState } from "react";
import { IconPin } from "../Icons";

/** Google Maps iframe loads only when asked for, so it never slows the Contact page down. */
export function MapEmbed({ src, title }: { src: string; title: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="overflow-hidden rounded-md border-2 border-navy">
      {show ? (
        <iframe src={src} title={title} referrerPolicy="no-referrer-when-downgrade" className="aspect-[4/3] w-full" />
      ) : (
        <button type="button" onClick={() => setShow(true)} className="grid aspect-[4/3] w-full place-items-center bg-navy-50 text-navy">
          <span className="flex flex-col items-center gap-2 font-semibold">
            <IconPin className="size-8" /> Show map
          </span>
        </button>
      )}
    </div>
  );
}
