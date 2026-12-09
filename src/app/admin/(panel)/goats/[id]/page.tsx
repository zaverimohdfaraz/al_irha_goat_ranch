import { GoatForm } from "@/components/admin/forms/GoatForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <GoatForm key={id} id={id === "new" ? null : id} />;
}
