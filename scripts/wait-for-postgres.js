const net = require('node:net');

if (!process.env.DATABASE_URL) {
	throw new Error('DATABASE_URL precisa estar definido em .env.development.');
}

const { hostname, port } = new URL(process.env.DATABASE_URL);
const deadline = Date.now() + 60_000;

function tentar() {
	console.log(
		'🟡 Aguardando PostgreSQL aceitar conexões em  -- ',
		process.env.DATABASE_URL
	);
	const socket = net.connect({
		host: hostname,
		port: Number(port) || 5432
	});

	socket.once('connect', () => {
		socket.end();
		console.log('🟢 Conexão aceita');
	});

	socket.once('error', (error) => {
		socket.destroy();

		if (Date.now() >= deadline) {
			console.error(
				`🔴 PostgreSQL não aceitou conexões em ${hostname}:${Number(port) || 5432} após 60s.`,
				error.message
			);
			process.exitCode = 1;
			return;
		}

		setTimeout(tentar, 1000);
	});

	socket.setTimeout(5000, () => {
		socket.destroy(new Error('Timeout ao conectar com PostgreSQL.'));
	});
}

tentar();
