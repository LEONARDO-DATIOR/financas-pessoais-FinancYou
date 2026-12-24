const baseUrl = process.env.TEST_BASE_URL || 'http://localhost:3000';

describe('GET /api/tipo', () => {
	it('retorna HTTP 200', async () => {
		const response = await fetch(`${baseUrl}/api/tipo`);

		expect(response.status).toBe(200);
	});
});

const test = ['olamundo', 'teste', 'testando'];
