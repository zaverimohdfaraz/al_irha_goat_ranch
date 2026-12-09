import { ServiceForm } from "@/components/admin/forms/ServiceForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ServiceForm key={id} id={id === "new" ? null : id} />;
}
