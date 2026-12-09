import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getBreeds, getSettings } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/site/PageHeader";
import { ContactCTA } from "@/components/site/ContactCTA";
import { AVAILABILITY_LABEL } from "@/lib/format";
import { IconArrow } from "@/components/Icons";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getSettings(), { path: "/breeds", title: "Goat Breeds — Saanen & Toggenburg", description: "Saanen and Toggenburg are Al Irha Goat Ranch's speciality, alongside Kota, Barbari and other local breeds." });
}

export default async function BreedsPage() {
  const breeds = await getBreeds();
  const special = breeds.filter((b) => b.isSpeciality);
  const others = breeds.filter((b) => !b.isSpeciality);
  return (
    <>
      <PageHeader eyebrow="Breeds" title="Our speciality lines" intro="Two Swiss breeds at the heart of the ranch, and the local breeds we work with alongside them." crumbs={[{ name: "Breeds", path: "/breeds" }]} />
      <section className="section py-12 sm:py-16">
        <div className="grid gap-8 md:grid-cols-2">
          {special.map((b) => (
            <Link key={b._id} href={`/breeds/${b.slug}`} className="rivet-card group block">
              <div className="relative m-3 mb-0 aspect-[4/3] overflow-hidden bg-sand">
                {b.image && <Image src={b.image.url} alt={b.image.alt || b.name} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover transition duration-500 group-hover:scale-[1.03]" />}
                <span className="absolute left-2 top-2 rotate-[-3deg] border-2 border-navy bg-white px-2.5 py-0.5 font-type text-sm uppercase tracking-wider text-navy">Our speciality</span>
              </div>
              <div className="p-5 sm:p-6">
                <p className="eyebrow text-[11px] text-muted">{b.origin}</p>
                <h2 className="mt-1.5 font-display text-3xl">{b.name}</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-ink/80">{b.shortDescription}</p>
                <span className="mt-5 inline-flex items-center gap-2 font-semibold text-navy">
                  About {b.name} <IconArrow />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {others.length > 0 && (
          <div className="mt-16">
            <h2 className="font-display text-2xl sm:text-3xl">Also at the ranch</h2>
            <ul className="mt-6 divide-y divide-dashed divide-ink/25 border-y border-dashed border-ink/25">
              {others.map((b) => (
                <li key={b._id}>
                  <Link href={`/breeds/${b.slug}`} className="group flex flex-col gap-1 py-5 sm:flex-row sm:items-center sm:gap-6">
                    <span className="font-display text-xl sm:w-48">{b.name}</span>
                    <span className="flex-1 text-[15px] text-muted">{b.shortDescription}</span>
                    <span className="font-type text-sm text-navy">{AVAILABILITY_LABEL[b.availability]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
      <ContactCTA title="Looking for a particular breed?" />
    </>
  );
}
