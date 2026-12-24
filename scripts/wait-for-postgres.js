const net = require('node:net');

const { hostname, port } = new URL(process.env.DATABASE_URL);

function tentar() {
	const socket = net.connect({ host: hostname, port: Number(port) || 5432 });

	socket.once('connect', () => {
		socket.end();
		console.log('🟢 Conexão aceita');
	});

	socket.once('error', () => {
		socket.destroy();
		console.log('🔴 Aguardando o Postgres...');
		setTimeout(tentar, 1000);
	});
}

tentar();
