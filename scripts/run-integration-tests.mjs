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
const distDir = '.next-test';
const nextCli = path.join(
	projectRoot,
	'node_modules',
	'next',
	'dist',
	'bin',
	'next'
);
const jestCli = path.join(
	projectRoot,
	'node_modules',
	'jest',
	'bin',
	'jest.js'
);
const waitForNext = path.join(projectRoot, 'scripts', 'wait-for-next.js');
const node = quote(process.execPath);
const extraJestArgs = process.argv.slice(2).map(quote).join(' ');

const { result: buildResult } = concurrently(
	[
		{
			name: 'build',
			command: `${node} ${quote(nextCli)} build`,
			env: {
				...process.env,
				NODE_ENV: 'production',
				NEXT_DIST_DIR: distDir
			}
		}
	],
	{
		cwd: projectRoot,
		prefix: 'name',
		successCondition: 'command-build'
	}
);

let testsPassed = false;

try {
	await buildResult;

	const { result } = concurrently(
		[
			{
				name: 'next',
				command: `${node} ${quote(nextCli)} start --hostname 127.0.0.1 --port ${port}`,
				env: {
					...process.env,
					NODE_ENV: 'production',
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

	await result;
	testsPassed = true;
} catch (error) {
	console.error(
		'A compilação ou execução dos testes de integração falhou.',
		error
	);
}

process.exitCode = testsPassed ? 0 : 1;
