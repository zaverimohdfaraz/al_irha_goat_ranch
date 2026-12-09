import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { getBreed, getRedirect, getSettings } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import { Faqs } from "@/components/site/Faqs";
import { PageHeader } from "@/components/site/PageHeader";
import { Markdown } from "@/components/site/Markdown";
import { MediaGrid } from "@/components/site/MediaGrid";
import { ContactCTA } from "@/components/site/ContactCTA";
import { AVAILABILITY_LABEL } from "@/lib/format";

type P = { params: Promise<{ slug: string }> };

// Rendered on first visit, then cached (ISR) until the CMS changes something.
export const revalidate = 3600;
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const [b, settings] = await Promise.all([getBreed(slug), getSettings()]);
  return b ? pageMetadata(settings, { path: `/breeds/${slug}`, title: `${b.name} goats`, description: b.shortDescription, image: b.image, seo: b }) : {};
}

export default async function BreedPage({ params }: P) {
  const { slug } = await params;
  const b = await getBreed(slug);
  if (!b) {
    const to = await getRedirect(`/breeds/${slug}`);
    if (to) permanentRedirect(to);
    notFound();
  }
  return (
    <>
      <PageHeader eyebrow={b.isSpeciality ? "Our speciality" : "Breed"} title={b.name} intro={b.shortDescription} image={b.image} crumbs={[{ name: "Breeds", path: "/breeds" }, { name: b.name, path: `/breeds/${b.slug}` }]} />
      <section className="section grid gap-10 py-12 sm:py-16 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Markdown source={b.content} />
          <Link href="/breeds" className="mt-10 inline-block font-semibold text-navy underline underline-offset-4">← All breeds</Link>
        </div>
        <aside className="lg:col-span-5">
          <dl className="stamp-box divide-y divide-dashed divide-ink/25 px-6 py-3">
            {b.origin && (
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-muted">Origin</dt>
                <dd className="text-right font-semibold">{b.origin}</dd>
              </div>
            )}
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-muted">Availability</dt>
              <dd className="text-right font-type text-navy">{AVAILABILITY_LABEL[b.availability]}</dd>
            </div>
            {b.traits.map((t) => (
              <div key={t.label} className="flex justify-between gap-4 py-3">
                <dt className="text-muted">{t.label}</dt>
                <dd className="text-right font-semibold">{t.value}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </section>
      {b.gallery.length > 0 && (
        <section className="section pb-14">
          <MediaGrid items={b.gallery} />
        </section>
      )}
      <Faqs faqs={b.faqs} />
      <ContactCTA title={`Ask about ${b.name} stock`} />
    </>
  );
}
