import { notFound } from 'next/navigation';
import { UpdateForm } from '@/components/entities/gasto/UpdateForm';

export default async function EditarGastoPage({ params }) {
	const { id } = await params;
	if (!/^\d+$/.test(id)) notFound();
	return <UpdateForm id={id} />;
}
