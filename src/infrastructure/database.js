import { Pool } from "pg";

const globalForPostgres = globalThis;

export const database =
  globalForPostgres.postgresPool ??
  new Pool({ connectionString: process.env.DATABASE_URL });

if (process.env.NODE_ENV !== "production") {
  globalForPostgres.postgresPool = database;
}
