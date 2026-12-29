jest.mock('../../../src/app/api/_shared/entityService.js', () => ({
	entityService: {
		create: jest.fn(async (_entity, values) => values)
	}
}));

import { POST } from '../../../src/app/api/renda/route.js';
import { entityService } from '../../../src/app/api/_shared/entityService.js';

function request(body) {
	return new Request('http://localhost/api/renda', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(body)
	});
}

describe('POST /api/renda', () => {
	beforeEach(() => {
		entityService.create.mockClear();
	});

	it('define o valor restante com o valor recebido', async () => {
		const response = await POST(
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
		expect(entityService.create).toHaveBeenCalledWith(
			'renda',
			expect.objectContaining({ valor_restante: 4200 })
		);
	});
});
