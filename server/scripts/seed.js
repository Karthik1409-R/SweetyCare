import "dotenv/config";
import bcrypt from "bcrypt";
import { pool } from "../config/db.js";

const demoUser = {
  name: "Demo User",
  email: "demo@sweetycare.com",
  password: "Demo@123",
};

const sampleReadings = [
  { readingDate: "2026-12-18", timeSlot: "morning_fasting", value: 104 },
  { readingDate: "2026-12-15", timeSlot: "after_breakfast", value: 138 },
  { readingDate: "2026-12-12", timeSlot: "after_lunch", value: 121 },
  { readingDate: "2026-12-09", timeSlot: "after_dinner", value: 154 },
  { readingDate: "2026-12-06", timeSlot: "morning_fasting", value: 96 },
  { readingDate: "2026-12-03", timeSlot: "after_breakfast", value: 145 },
  { readingDate: "2026-11-30", timeSlot: "after_lunch", value: 117 },
  { readingDate: "2026-11-27", timeSlot: "after_dinner", value: 164 },
  { readingDate: "2026-11-24", timeSlot: "morning_fasting", value: 101 },
  { readingDate: "2026-11-21", timeSlot: "after_lunch", value: 132 },
];

const passwordHash = await bcrypt.hash(demoUser.password, 12);
const client = await pool.connect();

try {
  await client.query("BEGIN");

  const userResult = await client.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE
     SET name = EXCLUDED.name,
         password_hash = EXCLUDED.password_hash
     RETURNING id`,
    [demoUser.name, demoUser.email, passwordHash],
  );
  const userId = userResult.rows[0].id;

  const parameters = [];
  const valueRows = sampleReadings.map((reading, index) => {
    const firstParameter = index * 4 + 1;
    parameters.push(userId, reading.readingDate, reading.timeSlot, reading.value);
    return `($${firstParameter}, $${firstParameter + 1}::date, $${firstParameter + 2}, $${firstParameter + 3})`;
  });

  await client.query(
    `INSERT INTO readings (user_id, reading_date, time_slot, value)
     VALUES ${valueRows.join(", ")}
     ON CONFLICT (user_id, reading_date, time_slot) DO UPDATE
     SET value = EXCLUDED.value,
         updated_at = CURRENT_TIMESTAMP`,
    parameters,
  );

  await client.query("COMMIT");
  console.log(`Seeded demo account ${demoUser.email} with ${sampleReadings.length} readings.`);
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}
