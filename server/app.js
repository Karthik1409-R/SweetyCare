import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { pool } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import readingsRoutes from "./routes/readingsRoutes.js";

export function createApp() {
  const app = express();
  app.set("trust proxy", 1);
  const rawOrigins = process.env.CLIENT_ORIGIN || "http://localhost:5173";
  const allowedOrigins = rawOrigins
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "10kb" }));
  app.use(cookieParser());

  app.get("/", (_req, res) => {
    res.json({
      success: true,
      message: "SweetyCare API is running.",
      health: "/api/health",
    });
  });

  app.get("/api/health", (_req, res) => {
    res.json({
      success: true,
      message: "Backend is running!",
    });
  });

  app.get("/api/health/db", async (_req, res) => {
    try {
      const result = await pool.query("SELECT current_database() AS database");
      return res.json({
        success: true,
        database: result.rows[0].database,
      });
    } catch (error) {
      console.error("Database health check failed:", error.message);
      return res.status(503).json({
        success: false,
        message: "Database connection is unavailable.",
      });
    }
  });

  // Test PostgreSQL connection
  app.get("/test-db", async (_req, res) => {
    try {
      const result = await pool.query("SELECT NOW(), current_database()");

      res.status(200).json({
        success: true,
        message: "PostgreSQL connected successfully!",
        database: result.rows[0].current_database,
        time: result.rows[0].now,
      });
    } catch (error) {
      console.error("Database test failed:", error.message);

      res.status(500).json({
        success: false,
        message: "PostgreSQL connection failed",
      });
    }
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/readings", readingsRoutes);

  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      message: "Route not found.",
    });
  });

  return app;
}

export default createApp();
