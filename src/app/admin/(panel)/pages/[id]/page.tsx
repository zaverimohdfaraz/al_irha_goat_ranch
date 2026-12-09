import { PageForm } from "@/components/admin/forms/PageForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PageForm key={id} id={id === "new" ? null : id} />;
}
