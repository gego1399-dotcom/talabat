import pg from "pg";
const { Client } = pg;
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing. Copy .env.example to .env.local and set it.");
  process.exit(1);
}
const client = new Client({ connectionString: process.env.DATABASE_URL });
try {
  await client.connect();
  const result = await client.query("SELECT COUNT(*)::int AS tables FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE'");
  console.log(`Connected to PostgreSQL. Public tables: ${result.rows[0].tables}`);
  if (result.rows[0].tables < 10) {
    console.error("Database appears uninitialized. Apply database/schema.sql and database/seed.sql.");
    process.exitCode = 1;
  }
} catch (error) {
  console.error("Database check failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => undefined);
}
