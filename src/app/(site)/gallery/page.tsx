import type { Metadata } from "next";
import { getGallery, getSettings } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/site/PageHeader";
import { GalleryGrid } from "@/components/site/GalleryGrid";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getSettings(), { path: "/gallery", title: "Gallery", description: "Photos and short videos of the goats, sheds and everyday life at Al Irha Goat Ranch, Padgha." });
}

export default async function GalleryPage() {
  const items = await getGallery();
  return (
    <>
      <PageHeader eyebrow="Gallery" title="Life at the ranch" intro="Goats, sheds and everyday moments from Al Irha." crumbs={[{ name: "Gallery", path: "/gallery" }]} />
      <section className="section py-12 sm:py-16">
        <GalleryGrid items={items} />
      </section>
    </>
  );
}
