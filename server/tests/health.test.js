import assert from "node:assert/strict";
import { after, test } from "node:test";
import request from "supertest";
import app from "../app.js";
import { pool } from "../config/db.js";

after(async () => {
  await pool.end();
});

test("GET / returns API status JSON instead of 404", async () => {
  const res = await request(app).get("/");
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.health, "/api/health");
});

test("GET /api/health returns running status", async () => {
  const res = await request(app).get("/api/health");
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
});

test("unknown routes return structured 404 JSON", async () => {
  const res = await request(app).get("/does-not-exist");
  assert.equal(res.status, 404);
  assert.equal(res.body.success, false);
  assert.equal(res.body.message, "Route not found.");
});
