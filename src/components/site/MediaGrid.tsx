import Image from "next/image";
import type { MediaDTO } from "@/lib/types";

export function MediaGrid({ items }: { items: MediaDTO[] }) {
  if (!items.length) return null;
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
      {items.map((m) =>
        m.resourceType === "video" ? (
          <video key={m._id} src={m.url} controls playsInline preload="metadata" className="aspect-[4/5] w-full rounded-md bg-ink object-cover" />
        ) : (
          <div key={m._id} className="relative aspect-[4/5] overflow-hidden rounded-md bg-sand">
            <Image src={m.url} alt={m.alt || ""} fill sizes="(min-width:768px) 33vw, 50vw" className="object-cover" />
          </div>
        )
      )}
    </div>
  );
}
