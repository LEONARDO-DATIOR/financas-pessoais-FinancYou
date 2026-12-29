import { createCollectionHandlers } from '../../../src/app/api/entityHandlers.js';

function request(body) {
	return new Request('http://localhost/api/gasto-previsto', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(body)
	});
}

function createHandler(service = { create: async (_entity, values) => values }) {
	return createCollectionHandlers('gasto-previsto', service);
}

function gastoPrevisto(body) {
	return {
		nome: 'Curso',
		mensal: true,
		valor_fixo: false,
		valor_total: 120,
		parcelas_totais: 3,
		dia_cobranca_mes: 10,
		forma_pagamento_id: 2,
		finalizado: false,
		...body
	};
}

describe('POST /api/gasto-previsto', () => {
	it('calcula os valores pendentes e da parcela', async () => {
		const response = await createHandler().POST(
			request(gastoPrevisto({}))
		);

		expect(response.status).toBe(200);
		expect(await response.json()).toMatchObject({
			valor_total: 120,
			valor_pendente: 120,
			parcelas_totais: 3,
			parcelas_pendentes: 3,
			valor_parcela: 40,
			motivo: null,
			tipo_id: null
		});
	});

	it('calcula o total pelo valor manual da parcela', async () => {
		const response = await createHandler().POST(
			request(
				gastoPrevisto({
					nome: 'Notebook',
					valor_fixo: true,
					valor_total: null,
					valor_parcela: 250,
					parcelas_totais: 4
				})
			)
		);

		expect(response.status).toBe(200);
		expect(await response.json()).toMatchObject({
			valor_total: 1000,
			valor_pendente: 1000,
			parcelas_pendentes: 4
		});
	});

	it.each([
		{ mensal: false, valor_fixo: false, valor_total: null },
		{ valor_fixo: true, valor_total: null, valor_parcela: null }
	])('exige o valor necessário para o modo selecionado', async (values) => {
		const service = { create: jest.fn() };
		const response = await createHandler(service).POST(
			request(gastoPrevisto(values))
		);

		expect(response.status).toBe(400);
		expect(service.create).not.toHaveBeenCalled();
	});

	it.each([0, 32])('rejeita o dia de cobrança %s', async (day) => {
		const service = { create: jest.fn() };
		const response = await createHandler(service).POST(
			request(gastoPrevisto({ dia_cobranca_mes: day }))
		);

		expect(response.status).toBe(400);
		expect(service.create).not.toHaveBeenCalled();
	});
});
