import { notFound } from "next/navigation";
import { EntityForm } from "@/presentation/components/EntityForm/EntityForm";

export default async function EditarGastoPage({ params }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  return <EntityForm entity="gasto" id={id} />;
}
