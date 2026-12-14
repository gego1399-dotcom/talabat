import { Pool } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var sanadPgPool: Pool | undefined;
}

export const db = global.sanadPgPool ?? new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: true } : undefined,
});

if (process.env.NODE_ENV !== "production") global.sanadPgPool = db;
