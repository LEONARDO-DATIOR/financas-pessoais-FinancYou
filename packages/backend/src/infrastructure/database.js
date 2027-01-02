import { Pool } from 'pg';

const globalForPostgres = globalThis;
const connectionString = process.env.DATABASE_URL;

if (!connectionString)
	throw new Error('DATABASE_URL precisa estar definido no ambiente.');

export const database =
	globalForPostgres.postgresPool ??
	new Pool({ connectionString });

if (process.env.NODE_ENV !== 'production') {
	globalForPostgres.postgresPool = database;
}
