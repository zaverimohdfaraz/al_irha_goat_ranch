import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getPage, getRedirect, getSettings } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import { Faqs } from "@/components/site/Faqs";
import { PageHeader } from "@/components/site/PageHeader";
import { Markdown } from "@/components/site/Markdown";
import { MediaGrid } from "@/components/site/MediaGrid";
import { ContactCTA } from "@/components/site/ContactCTA";
import { YouTube } from "@/components/site/YouTube";

type P = { params: Promise<{ slug: string }> };

// Rendered on first visit, then cached (ISR) until the CMS changes something.
export const revalidate = 3600;
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const [p, settings] = await Promise.all([getPage(slug), getSettings()]);
  return p ? pageMetadata(settings, { path: `/${slug}`, title: p.title, description: p.shortDescription, image: p.coverImage, seo: p }) : {};
}

export default async function CmsPage({ params }: P) {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) {
    const to = await getRedirect(`/${slug}`);
    if (to) permanentRedirect(to);
    notFound();
  }
  const media = [...page.images, ...page.videos];
  return (
    <>
      <PageHeader eyebrow={page.eyebrow} title={page.title} intro={page.shortDescription} image={page.coverImage} crumbs={[{ name: page.title, path: `/${page.slug}` }]} />
      <section className="section grid gap-10 py-12 sm:py-16 lg:grid-cols-12">
        <div className={page.highlights.length ? "lg:col-span-7" : "lg:col-span-8"}>
          <Markdown source={page.content} />
        </div>
        {page.highlights.length > 0 && (
          <aside className="lg:col-span-5">
            <dl className="stamp-box divide-y divide-dashed divide-ink/25 px-6 py-3 lg:sticky lg:top-24">
              {page.highlights.map((h) => (
                <div key={h.label} className="py-3.5">
                  <dt className="eyebrow text-[11px] text-muted">{h.label}</dt>
                  <dd className="mt-1 text-lg font-semibold">{h.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        )}
      </section>
      {(media.length > 0 || page.youtubeUrl) && (
        <section className="section space-y-6 pb-14">
          {page.youtubeUrl && (
            <div className="max-w-3xl">
              <YouTube url={page.youtubeUrl} title={page.title} />
            </div>
          )}
          <MediaGrid items={media} />
        </section>
      )}
      <Faqs faqs={page.faqs} />
      <ContactCTA />
    </>
  );
}
