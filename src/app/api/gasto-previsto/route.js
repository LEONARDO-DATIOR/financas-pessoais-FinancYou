import { NextResponse } from 'next/server';
import { entityService } from '../_shared/entityService.js';
import {
	internalError,
	readJsonBody,
	validationResponse
} from '../_shared/http.js';
import { validateGastoPrevisto } from './validator.js';

export async function GET() {
	try {
		return NextResponse.json(await entityService.list('gasto-previsto'));
	} catch (error) {
		return internalError('Não foi possível carregar os registros.', error);
	}
}

export async function POST(request) {
	try {
		const parsedBody = await readJsonBody(request);
		if (parsedBody.response) return parsedBody.response;

		const result = validateGastoPrevisto(parsedBody.body);
		const invalid = validationResponse(result);
		if (invalid) return invalid;

		return NextResponse.json(
			await entityService.create('gasto-previsto', result.values),
			{ status: 200 }
		);
	} catch (error) {
		return internalError('Não foi possível criar o registro.', error);
	}
}
