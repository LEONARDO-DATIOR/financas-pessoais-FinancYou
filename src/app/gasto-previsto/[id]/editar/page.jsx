import { notFound } from 'next/navigation';
import { UpdateForm } from '@/components/entities/gasto-previsto/UpdateForm';

export default async function EditarGastoPrevistoPage({ params }) {
	const { id } = await params;
	if (!/^\d+$/.test(id)) notFound();
	return <UpdateForm id={id} />;
}
