import Image from "next/image";
import Link from "next/link";
import type { MediaDTO } from "@/lib/types";
import { getSettings } from "@/lib/queries";
import { webPageJsonLd } from "@/lib/structured-data";
import { JsonLd } from "./JsonLd";

type Crumb = { name: string; path: string };

/** Dark title band used at the top of every inner page, with visible breadcrumbs + WebPage/BreadcrumbList JSON-LD. */
export async function PageHeader({ eyebrow, title, intro, image, crumbs }: { eyebrow?: string; title: string; intro?: string; image?: MediaDTO | null; crumbs: Crumb[] }) {
  const settings = await getSettings();
  const path = crumbs[crumbs.length - 1]?.path ?? "/";
  return (
    <section className="relative isolate overflow-hidden bg-navy-900 text-white">
      {image && image.resourceType === "image" && (
        <>
          <Image src={image.url} alt="" fill priority sizes="100vw" className="-z-20 object-cover opacity-45" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-900/70 via-navy-900/55 to-navy-900" />
        </>
      )}
      <div className="section pb-12 pt-28 sm:pb-16 sm:pt-36">
        <nav aria-label="Breadcrumb" className="mb-5">
          <ol className="flex flex-wrap items-center gap-1.5 text-[13px] text-white/60">
            <li><Link href="/" className="hover:text-white">Home</Link></li>
            {crumbs.map((c, i) => (
              <li key={c.path} className="flex items-center gap-1.5">
                <span aria-hidden>/</span>
                {i === crumbs.length - 1 ? <span aria-current="page" className="text-white/85">{c.name}</span> : <Link href={c.path} className="hover:text-white">{c.name}</Link>}
              </li>
            ))}
          </ol>
        </nav>
        {eyebrow && <p className="eyebrow text-white/70">{eyebrow}</p>}
        <h1 className="mt-3 max-w-3xl font-display text-4xl leading-[1.05] sm:text-6xl">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl font-type text-lg leading-relaxed text-white/85 sm:text-xl">{intro}</p>}
      </div>
      <JsonLd data={webPageJsonLd(settings, path, title, intro ?? "", crumbs)} />
    </section>
  );
}
