import { createCollectionHandlers } from '../../../src/app/api/entityHandlers.js';

function request(body) {
	return new Request('http://localhost/api/renda', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(body)
	});
}

describe('POST /api/renda', () => {
	it('define o valor restante com o valor recebido', async () => {
		const handler = createCollectionHandlers('renda', {
			create: async (_entity, values) => values
		});

		const response = await handler.POST(
			request({
				nome: 'Salário',
				data: '2026-12-01',
				valor_recebido: 4200,
				valor_restante: 12,
				fonte_renda_id: 3
			})
		);

		expect(response.status).toBe(200);
		expect(await response.json()).toMatchObject({
			valor_restante: 4200
		});
	});
});
