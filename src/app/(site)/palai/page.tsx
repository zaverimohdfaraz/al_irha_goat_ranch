import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getService, getSettings } from "@/lib/queries";
import { ServiceView } from "@/components/site/ServiceView";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [s, settings] = await Promise.all([getService("palai"), getSettings()]);
  return s ? pageMetadata(settings, { path: "/palai", title: s.title, description: s.shortDescription, image: s.image, seo: s }) : {};
}

export default async function Page() {
  const s = await getService("palai");
  if (!s) notFound();
  return <ServiceView service={s} eyebrow="Goat boarding" path="/palai" />;
}
