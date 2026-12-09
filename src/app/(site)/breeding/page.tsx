import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getService, getSettings } from "@/lib/queries";
import { ServiceView } from "@/components/site/ServiceView";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [s, settings] = await Promise.all([getService("breeding"), getSettings()]);
  return s ? pageMetadata(settings, { path: "/breeding", title: s.title, description: s.shortDescription, image: s.image, seo: s }) : {};
}

export default async function Page() {
  const s = await getService("breeding");
  if (!s) notFound();
  return <ServiceView service={s} eyebrow="Saanen · Toggenburg" path="/breeding" />;
}
