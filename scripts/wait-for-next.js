const baseUrl = process.env.TEST_BASE_URL || 'http://localhost:3000';
const requiredEndpoints = [
	'/api/categoria',
	'/api/forma-pagamento',
	'/api/fonte-renda',
	'/api/gasto',
	'/api/gasto-previsto',
	'/api/renda',
	'/api/tipo'
];
const timeoutMs = 120_000;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function verifyEndpoint(endpoint) {
	const response = await fetch(`${baseUrl}${endpoint}`, {
		signal: AbortSignal.timeout(5_000)
	});

	if (!response.ok) {
		throw new Error(`${endpoint} respondeu HTTP ${response.status}`);
	}
}

async function waitForNext() {
	const deadline = Date.now() + timeoutMs;
	let lastError;

	while (Date.now() < deadline) {
		try {
			for (const endpoint of requiredEndpoints) {
				await verifyEndpoint(endpoint);
			}

			console.log('Servidor Next.js e APIs de integração prontos.');
			return;
		} catch (error) {
			lastError = error;
			await delay(500);
		}
	}

	throw new Error(
		`Next.js não ficou pronto em ${timeoutMs / 1000}s: ${lastError.message}`
	);
}

waitForNext().catch((error) => {
	console.error(error.message);
	process.exitCode = 1;
});
