import { notFound } from "next/navigation";
import { EntityForm } from "@/presentation/components/EntityForm/EntityForm";

export default async function EditarFonteRendaPage({ params }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  return <EntityForm entity="fonte-renda" id={id} />;
}
