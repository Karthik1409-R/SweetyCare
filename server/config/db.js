
import { Pool } from "pg";

export const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST || "127.0.0.1",
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT || 5433),
    connectionTimeoutMillis: 10000,
});

pool.on("connect", () => {
    console.log("PostgreSQL connection established");
});

pool.on("error", (err) => {
    console.error("Unexpected PostgreSQL error:", err.message);
});

// Verify database connection
export const verifyDatabaseConnection = async () => {
    try {
        const result = await pool.query("SELECT NOW()");
        console.log("PostgreSQL connected successfully!");
        console.log("Database time:", result.rows[0].now);
        return true;
    } catch (error) {
        console.error("PostgreSQL connection failed:", error.message);
        return false;
    }
};
