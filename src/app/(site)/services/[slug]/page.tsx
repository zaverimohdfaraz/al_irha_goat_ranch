import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getRedirect, getService, getSettings } from "@/lib/queries";
import { ServiceView } from "@/components/site/ServiceView";
import { pageMetadata } from "@/lib/seo";

type P = { params: Promise<{ slug: string }> };

// Rendered on first visit, then cached (ISR) until the CMS changes something.
export const revalidate = 3600;
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const [s, settings] = await Promise.all([getService(slug), getSettings()]);
  return s ? pageMetadata(settings, { path: `/services/${slug}`, title: s.title, description: s.shortDescription, image: s.image, seo: s }) : {};
}

export default async function Page({ params }: P) {
  const { slug } = await params;
  if (slug === "palai" || slug === "breeding") permanentRedirect(`/${slug}`);
  const s = await getService(slug);
  if (!s) {
    const to = await getRedirect(`/services/${slug}`);
    if (to) permanentRedirect(to);
    notFound();
  }
  return <ServiceView service={s} eyebrow="Our services" path={`/services/${slug}`} />;
}
