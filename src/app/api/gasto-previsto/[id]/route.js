import { NextResponse } from 'next/server';
import { entityService } from '../../_shared/entityService.js';
import {
	internalError,
	invalidIdResponse,
	notFoundRecordResponse,
	parseId,
	readJsonBody,
	validationResponse
} from '../../_shared/http.js';
import { validateGastoPrevisto } from '../validator.js';

export async function GET(_request, context) {
	const { id: value } = await context.params;
	const id = parseId(value);
	if (!id) return invalidIdResponse();

	try {
		const record = await entityService.get('gasto-previsto', id);
		return record ? NextResponse.json(record) : notFoundRecordResponse();
	} catch (error) {
		return internalError('Não foi possível carregar o registro.', error);
	}
}

export async function PUT(request, context) {
	const { id: value } = await context.params;
	const id = parseId(value);
	if (!id) return invalidIdResponse();

	try {
		const parsedBody = await readJsonBody(request);
		if (parsedBody.response) return parsedBody.response;

		const result = validateGastoPrevisto(parsedBody.body);
		const invalid = validationResponse(result);
		if (invalid) return invalid;

		const record = await entityService.update(
			'gasto-previsto',
			id,
			result.values
		);
		return record ? NextResponse.json(record) : notFoundRecordResponse();
	} catch (error) {
		return internalError('Não foi possível atualizar o registro.', error);
	}
}

export async function DELETE(_request, context) {
	const { id: value } = await context.params;
	const id = parseId(value);
	if (!id) return invalidIdResponse();

	try {
		const deleted = await entityService.delete('gasto-previsto', id);
		return deleted
			? new Response(null, { status: 204 })
			: notFoundRecordResponse();
	} catch (error) {
		return internalError('Não foi possível excluir o registro.', error);
	}
}
