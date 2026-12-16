import "dotenv/config";
import { randomUUID } from "node:crypto";
import bcrypt from "bcrypt";
import { pool } from "../config/db.js";

const email = `db-check-${randomUUID()}@example.invalid`;
const verificationSecret = randomUUID();
const passwordHash = await bcrypt.hash(verificationSecret, 12);
const client = await pool.connect();

try {
  await client.query("BEGIN");
  const inserted = await client.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, name, email, password_hash`,
    ["Database Verification", email, passwordHash],
  );
  const stored = await client.query(
    "SELECT id, name, email, password_hash FROM users WHERE id = $1",
    [inserted.rows[0].id],
  );

  if (
    stored.rowCount !== 1 ||
    stored.rows[0].email !== email ||
    !(await bcrypt.compare(verificationSecret, stored.rows[0].password_hash))
  ) {
    throw new Error("Inserted test user could not be verified.");
  }

  await client.query("ROLLBACK");
  console.log("Database connection and user insert/read verification succeeded.");
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}
