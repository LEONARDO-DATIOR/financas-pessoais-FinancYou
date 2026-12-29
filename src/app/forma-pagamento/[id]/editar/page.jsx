import { notFound } from 'next/navigation';
import { UpdateForm } from '@/components/entities/forma-pagamento/UpdateForm';

export default async function EditarFormaPagamentoPage({ params }) {
	const { id } = await params;
	if (!/^\d+$/.test(id)) notFound();
	return <UpdateForm id={id} />;
}
