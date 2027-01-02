import { rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { concurrently } from 'concurrently';

const projectRoot = path.resolve(
	path.dirname(fileURLToPath(import.meta.url)),
	'..'
);
const envPath = path.join(projectRoot, '.env.development');
const envResult = dotenv.config({ path: envPath });

if (envResult.error && !process.env.DATABASE_URL) {
	throw new Error(
		'Não foi possível carregar .env.development e DATABASE_URL não está definido.'
	);
}

if (!process.env.DATABASE_URL) {
	throw new Error('DATABASE_URL precisa estar definido em .env.development.');
}

function findAvailablePort() {
	return new Promise((resolve, reject) => {
		const server = createServer();

		server.once('error', reject);
		server.listen(0, '127.0.0.1', () => {
			const { port } = server.address();
			server.close((error) => {
				if (error) {
					reject(error);
					return;
				}

				resolve(port);
			});
		});
	});
}

function quote(value) {
	return `"${value.replaceAll('"', '\\"')}"`;
}

const port = await findAvailablePort();
const baseUrl = `http://127.0.0.1:${port}`;
const distDir = `.next-test-${process.pid}`;
const nextCli = path.join(projectRoot, 'node_modules', 'next', 'dist', 'bin', 'next');
const jestCli = path.join(projectRoot, 'node_modules', 'jest', 'bin', 'jest.js');
const waitForNext = path.join(projectRoot, 'scripts', 'wait-for-next.js');
const node = quote(process.execPath);
const extraJestArgs = process.argv.slice(2).map(quote).join(' ');

const { result } = concurrently(
	[
		{
			name: 'next',
			command: `${node} ${quote(nextCli)} dev --hostname 127.0.0.1 --port ${port}`,
			env: {
				...process.env,
				NODE_ENV: 'development',
				NEXT_DIST_DIR: distDir
			}
		},
		{
			name: 'jest',
			command: `${node} ${quote(waitForNext)} && ${node} ${quote(jestCli)} --runInBand --verbose ${extraJestArgs}`,
			env: {
				...process.env,
				NODE_ENV: 'test',
				TEST_BASE_URL: baseUrl
			}
		}
	],
	{
		cwd: projectRoot,
		killOthersOn: ['failure', 'success'],
		prefix: 'name',
		successCondition: 'command-jest'
	}
);

try {
	await result;
} catch (error) {
	console.error('A execução dos testes de integração falhou.', error);
	process.exitCode = 1;
} finally {
	try {
		await rm(path.join(projectRoot, distDir), {
			force: true,
			recursive: true
		});
	} catch (error) {
		console.error(
			'Não foi possível remover a pasta temporária do Next.js.',
			error
		);
	}
}
