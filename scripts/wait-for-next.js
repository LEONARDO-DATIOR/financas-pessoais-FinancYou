async function verificarServidorNext(tentativas = 10) {
	try {
		await fetch('http://localhost:3000');
		console.log('🟢 Servidor Next.js está em execução.');
	} catch (error) {
		if (tentativas <= 1) {
			if (error.message == 'fetch failed') {
				console.error('▶️  Next.js não subiu. Tentando novamente... ');
				process.exit(1);
			} else {
				console.error(
					'🔴 Erro ao verificar o servidor Next.js:',
					error
				);
			}
		}
		setTimeout(() => verificarServidorNext(tentativas - 1), 1000);
	}
}

verificarServidorNext();
