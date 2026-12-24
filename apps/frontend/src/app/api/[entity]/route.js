import { createCollectionHandlers } from '@/app/api/entityHandlers';
import { isEntityKey } from '@financyou/domain/entities';
import { NextResponse } from 'next/server';

export async function GET(_request, context) {
	const { entity } = await context.params;
	if (!isEntityKey(entity)) {
		return NextResponse.json(
			{ error: 'Entidade não encontrada.' },
			{ status: 404 }
		);
	}
	return createCollectionHandlers(entity).GET();
}

export async function POST(request, context) {
	const { entity } = await context.params;
	if (!isEntityKey(entity)) {
		return NextResponse.json(
			{ error: 'Entidade não encontrada.' },
			{ status: 404 }
		);
	}
	return createCollectionHandlers(entity).POST(request);
}
