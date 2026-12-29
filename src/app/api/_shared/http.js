import { NextResponse } from 'next/server';

export function parseId(value) {
	const id = Number(value);
	return Number.isInteger(id) && id > 0 ? id : null;
}

export async function readJsonBody(request) {
	try {
		return { body: await request.json() };
	} catch {
		return {
			response: NextResponse.json(
				{ error: 'O corpo da requisição não contém JSON válido.' },
				{ status: 400 }
			)
		};
	}
}

export function validationResponse(result) {
	return 'error' in result
		? NextResponse.json({ error: result.error }, { status: 400 })
		: null;
}

export function invalidIdResponse() {
	return NextResponse.json(
		{ error: 'Identificador inválido.' },
		{ status: 400 }
	);
}

export function notFoundRecordResponse() {
	return NextResponse.json(
		{ error: 'Registro não encontrado.' },
		{ status: 404 }
	);
}

export function internalError(message, error) {
	console.error(message, error);
	return NextResponse.json({ error: message }, { status: 500 });
}
