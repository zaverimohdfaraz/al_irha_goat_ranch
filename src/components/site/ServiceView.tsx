import Image from "next/image";
import type { ServiceDTO } from "@/lib/types";
import { PageHeader } from "./PageHeader";
import { Markdown } from "./Markdown";
import { MediaGrid } from "./MediaGrid";
import { ContactCTA } from "./ContactCTA";
import { formatINR } from "@/lib/format";
import { Faqs } from "./Faqs";

export function ServiceView({ service: s, eyebrow, path }: { service: ServiceDTO; eyebrow: string; path: string }) {
  const price =
    s.showPricing && (s.priceFrom || s.priceTo)
      ? [s.priceFrom ? formatINR(s.priceFrom) : "", s.priceTo ? formatINR(s.priceTo) : ""].filter(Boolean).join(" – ")
      : "";
  return (
    <>
      <PageHeader eyebrow={eyebrow} title={s.title} intro={s.shortDescription} image={s.image} crumbs={[{ name: s.title, path }]} />
      <section className="section grid gap-10 py-12 sm:py-16 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Markdown source={s.content} />
        </div>
        <aside className="space-y-6 lg:col-span-5">
          <div className="stamp-box p-6 sm:p-7">
            <p className="eyebrow text-[11px] text-muted">Pricing</p>
            {price ? (
              <p className="mt-2 font-display text-3xl">
                {s.priceFrom && !s.priceTo ? "From " : ""}
                {price}
                {s.priceUnit && <span className="ml-1 font-sans text-base font-normal text-muted">{s.priceUnit}</span>}
              </p>
            ) : (
              <p className="mt-2 font-display text-2xl">On enquiry</p>
            )}
            {s.priceNote && <p className="mt-2 text-[15px] text-muted">{s.priceNote}</p>}
          </div>
          {s.features.length > 0 && (
            <ul className="divide-y divide-dashed divide-ink/25 rounded-md border border-ink/15 bg-white">
              {s.features.map((f) => (
                <li key={f} className="flex gap-3 px-5 py-3.5 text-[15px]">
                  <span className="text-navy">✦</span> {f}
                </li>
              ))}
            </ul>
          )}
          {s.image && s.gallery.length === 0 && (
            <div className="relative hidden aspect-[4/5] overflow-hidden rounded-md lg:block">
              <Image src={s.image.url} alt={s.image.alt || s.title} fill sizes="40vw" className="object-cover" />
            </div>
          )}
        </aside>
      </section>
      {s.gallery.length > 0 && (
        <section className="section pb-14">
          <MediaGrid items={s.gallery} />
        </section>
      )}
      <Faqs faqs={s.faqs} />
      <ContactCTA title={`Ask about ${s.title.toLowerCase()}`} />
    </>
  );
}
