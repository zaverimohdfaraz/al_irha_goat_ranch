import { GalleryForm } from "@/components/admin/forms/GalleryForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <GalleryForm key={id} id={id === "new" ? null : id} />;
}
