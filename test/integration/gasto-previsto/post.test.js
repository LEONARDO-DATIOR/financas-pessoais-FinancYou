jest.mock('../../../src/app/api/_shared/entityService.js', () => ({
	entityService: {
		create: jest.fn(async (_entity, values) => values)
	}
}));

import { POST } from '../../../src/app/api/gasto-previsto/route.js';
import { entityService } from '../../../src/app/api/_shared/entityService.js';

function request(body) {
	return new Request('http://localhost/api/gasto-previsto', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(body)
	});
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
	beforeEach(() => {
		entityService.create.mockClear();
	});

	it('calcula os valores pendentes e da parcela', async () => {
		const response = await POST(request(gastoPrevisto({})));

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
		expect(entityService.create).toHaveBeenCalledWith(
			'gasto-previsto',
			expect.objectContaining({ valor_parcela: 40 })
		);
	});

	it('calcula o total pelo valor manual da parcela', async () => {
		const response = await POST(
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
		const response = await POST(request(gastoPrevisto(values)));

		expect(response.status).toBe(400);
		expect(entityService.create).not.toHaveBeenCalled();
	});

	it.each([0, 32])('rejeita o dia de cobrança %s', async (day) => {
		const response = await POST(
			request(gastoPrevisto({ dia_cobranca_mes: day }))
		);

		expect(response.status).toBe(400);
		expect(entityService.create).not.toHaveBeenCalled();
	});
});
