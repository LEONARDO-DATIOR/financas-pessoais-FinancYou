import { createItemHandlers } from '@/app/api/entityHandlers';
import { isEntityKey } from '@/domain/entities/definitions';
import { NextResponse } from 'next/server';

async function getHandlers(context) {
	const { entity, id } = await context.params;
	return isEntityKey(entity)
		? { handlers: createItemHandlers(entity), params: { id } }
		: null;
}

export async function GET(request, context) {
	const result = await getHandlers(context);
	return result
		? result.handlers.GET(request, { params: result.params })
		: NextResponse.json(
				{ error: 'Entidade não encontrada.' },
				{ status: 404 }
			);
}

export async function PUT(request, context) {
	const result = await getHandlers(context);
	return result
		? result.handlers.PUT(request, { params: result.params })
		: NextResponse.json(
				{ error: 'Entidade não encontrada.' },
				{ status: 404 }
			);
}

export async function DELETE(request, context) {
	const result = await getHandlers(context);
	return result
		? result.handlers.DELETE(request, { params: result.params })
		: NextResponse.json(
				{ error: 'Entidade não encontrada.' },
				{ status: 404 }
			);
}
