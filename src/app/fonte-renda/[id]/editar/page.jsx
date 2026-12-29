import { notFound } from 'next/navigation';
import { UpdateForm } from '@/components/entities/fonte-renda/UpdateForm';

export default async function EditarFonteRendaPage({ params }) {
	const { id } = await params;
	if (!/^\d+$/.test(id)) notFound();
	return <UpdateForm id={id} />;
}
