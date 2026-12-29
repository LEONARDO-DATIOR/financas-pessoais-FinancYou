import { notFound } from 'next/navigation';
import { UpdateForm } from '@/components/entities/categoria/UpdateForm';

export default async function EditarCategoriaPage({ params }) {
	const { id } = await params;
	if (!/^\d+$/.test(id)) notFound();
	return <UpdateForm id={id} />;
}
