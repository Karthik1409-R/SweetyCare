import "dotenv/config";
import { Client } from "pg";

const database = process.env.DB_NAME || "sweety";
const username = process.env.DB_USER;

if (!username) {
  throw new Error("Set DB_USER in server/.env before setting up the database.");
}

function quoteIdentifier(identifier) {
  return `"${identifier.replaceAll('"', '""')}"`;
}

const connectionOptions = {
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 5432),
  user: username,
  password: process.env.DB_PASSWORD,
};

const adminClient = new Client({
  ...connectionOptions,
  database: process.env.DB_ADMIN_DATABASE || "postgres",
});

await adminClient.connect();
try {
  const result = await adminClient.query(
    "SELECT 1 FROM pg_database WHERE datname = $1",
    [database],
  );
  if (result.rowCount === 0) {
    await adminClient.query(`CREATE DATABASE ${quoteIdentifier(database)}`);
  }
} finally {
  await adminClient.end();
}

const databaseClient = new Client({ ...connectionOptions, database });
await databaseClient.connect();
try {
  await databaseClient.query(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGSERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await databaseClient.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_idx
    ON users (lower(email))
  `);
  console.log(`Database "${database}" and users table are ready.`);
} finally {
  await databaseClient.end();
}
