import { notFound } from 'next/navigation';
import { UpdateForm } from '@/components/entities/renda/UpdateForm';

export default async function EditarRendaPage({ params }) {
	const { id } = await params;
	if (!/^\d+$/.test(id)) notFound();
	return <UpdateForm id={id} />;
}
