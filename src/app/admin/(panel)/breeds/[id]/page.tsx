import { BreedForm } from "@/components/admin/forms/BreedForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BreedForm key={id} id={id === "new" ? null : id} />;
}
