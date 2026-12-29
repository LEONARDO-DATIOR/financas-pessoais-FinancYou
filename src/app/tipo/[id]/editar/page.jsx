import { notFound } from 'next/navigation';
import { UpdateForm } from '@/components/entities/tipo/UpdateForm';

export default async function EditarTipoPage({ params }) {
	const { id } = await params;
	if (!/^\d+$/.test(id)) notFound();
	return <UpdateForm id={id} />;
}
