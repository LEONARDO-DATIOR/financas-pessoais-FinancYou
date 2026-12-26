import { notFound } from 'next/navigation';
import { EntityForm } from '@/components/EntityForm/EntityForm';

export default async function EditarRendaPage({ params }) {
	const { id } = await params;
	if (!/^\d+$/.test(id)) notFound();
	return <EntityForm entity="renda" id={id} />;
}
