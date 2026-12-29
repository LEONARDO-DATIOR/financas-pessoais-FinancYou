import { NextResponse } from 'next/server';

function entityNotFoundResponse() {
	return NextResponse.json(
		{ error: 'Entidade não encontrada.' },
		{ status: 404 }
	);
}

export async function GET() {
	return entityNotFoundResponse();
}

export async function PUT() {
	return entityNotFoundResponse();
}

export async function DELETE() {
	return entityNotFoundResponse();
}
