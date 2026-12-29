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
import { validateFormaPagamento } from '../validator.js';

export async function GET(_request, context) {
	const { id: value } = await context.params;
	const id = parseId(value);
	if (!id) return invalidIdResponse();

	try {
		const record = await entityService.get('forma-pagamento', id);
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

		const result = validateFormaPagamento(parsedBody.body);
		const invalid = validationResponse(result);
		if (invalid) return invalid;

		const record = await entityService.update(
			'forma-pagamento',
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
		const deleted = await entityService.delete('forma-pagamento', id);
		return deleted
			? new Response(null, { status: 204 })
			: notFoundRecordResponse();
	} catch (error) {
		return internalError('Não foi possível excluir o registro.', error);
	}
}
