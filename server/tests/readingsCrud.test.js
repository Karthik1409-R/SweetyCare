import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import request from "supertest";
import app from "../app.js";
import { pool } from "../config/db.js";

function formatOffsetDate(daysAgo) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - daysAgo);
  return date.toISOString().slice(0, 10);
}

const runId = randomUUID();
const userAEmail = `crud-test-a-${runId}@example.invalid`;
const userBEmail = `crud-test-b-${runId}@example.invalid`;
const password = "TestPassword123!";

let agentA;
let agentB;
let userAId;
let userBId;

async function signupAndSignin(email, name) {
  const agent = request.agent(app);
  const signupRes = await agent.post("/api/auth/signup").send({
    name,
    email,
    password,
    confirmPassword: password,
  });
  assert.equal(signupRes.status, 201);

  const signinRes = await agent.post("/api/auth/signin").send({
    email,
    password,
  });
  assert.equal(signinRes.status, 200);
  return { agent, userId: signinRes.body.user.id };
}

before(async () => {
  const a = await signupAndSignin(userAEmail, "Test User A");
  const b = await signupAndSignin(userBEmail, "Test User B");
  agentA = a.agent;
  userAId = a.userId;
  agentB = b.agent;
  userBId = b.userId;
});

after(async () => {
  if (userAId || userBId) {
    await pool.query("DELETE FROM users WHERE id = ANY($1::int[])", [
      [userAId, userBId].filter(Boolean),
    ]);
  }
  await pool.end();
});

test("rejects unauthenticated requests to readings endpoints", async () => {
  const listRes = await request(app).get("/api/readings");
  assert.equal(listRes.status, 401);

  const createRes = await request(app).post("/api/readings").send({
    reading_date: formatOffsetDate(0),
    time_slot: "morning_fasting",
    value: 100,
  });
  assert.equal(createRes.status, 401);

  const updateRes = await request(app).put("/api/readings/1").send({
    reading_date: formatOffsetDate(0),
    time_slot: "morning_fasting",
    value: 100,
  });
  assert.equal(updateRes.status, 401);

  const deleteRes = await request(app).delete("/api/readings/1");
  assert.equal(deleteRes.status, 401);
});

test("supports full CRUD, validation, duplicate prevention, filtering, sorting, and user isolation", async () => {
  const today = formatOffsetDate(0);
  const twoDaysAgo = formatOffsetDate(2);
  const fortyDaysAgo = formatOffsetDate(40);

  // Validation failures on POST
  for (const badPayload of [
    { reading_date: today, time_slot: "morning_fasting", value: 39 },
    { reading_date: today, time_slot: "morning_fasting", value: 601 },
    { reading_date: today, time_slot: "morning_fasting", value: 105.5 },
    { reading_date: today, time_slot: "morning_fasting", value: "abc" },
    { reading_date: today, time_slot: "morning_fasting" },
    { reading_date: today, time_slot: "invalid_slot", value: 100 },
    { reading_date: "2026-02-30", time_slot: "morning_fasting", value: 100 },
  ]) {
    const res = await agentA.post("/api/readings").send(badPayload);
    assert.equal(res.status, 400, `Expected 400 for payload ${JSON.stringify(badPayload)}`);
    assert.equal(res.body.success, false);
  }

  // Create boundary & multi-date readings for User A
  const createMorning = await agentA.post("/api/readings").send({
    reading_date: today,
    time_slot: "morning_fasting",
    value: 40,
  });
  assert.equal(createMorning.status, 201);
  assert.equal(createMorning.body.reading.value, 40);

  const createDinner = await agentA.post("/api/readings").send({
    reading_date: today,
    time_slot: "after_dinner",
    value: 600,
  });
  assert.equal(createDinner.status, 201);
  assert.equal(createDinner.body.reading.value, 600);

  const createOld = await agentA.post("/api/readings").send({
    reading_date: fortyDaysAgo,
    time_slot: "after_lunch",
    value: 145,
  });
  assert.equal(createOld.status, 201);

  const createRecent = await agentA.post("/api/readings").send({
    reading_date: twoDaysAgo,
    time_slot: "after_breakfast",
    value: 118,
  });
  assert.equal(createRecent.status, 201);

  // Prevent duplicate for same user + date + slot
  const duplicateRes = await agentA.post("/api/readings").send({
    reading_date: today,
    time_slot: "morning_fasting",
    value: 99,
  });
  assert.equal(duplicateRes.status, 409);

  // User B can create on the same date & slot as User A
  const userBCreate = await agentB.post("/api/readings").send({
    reading_date: today,
    time_slot: "morning_fasting",
    value: 95,
  });
  assert.equal(userBCreate.status, 201);
  const userBReadingId = userBCreate.body.reading.id;

  // Read & newest-first sort for User A (and isolation from User B)
  const listAll = await agentA.get("/api/readings");
  assert.equal(listAll.status, 200);
  assert.equal(listAll.body.readings.length, 4);
  assert.deepEqual(
    listAll.body.readings.map((r) => [r.reading_date, r.time_slot]),
    [
      [today, "after_dinner"],
      [today, "morning_fasting"],
      [twoDaysAgo, "after_breakfast"],
      [fortyDaysAgo, "after_lunch"],
    ],
  );
  assert.ok(!listAll.body.readings.some((r) => r.id === userBReadingId));

  // Filter by date
  const byDate = await agentA.get("/api/readings").query({ date: today });
  assert.equal(byDate.status, 200);
  assert.equal(byDate.body.readings.length, 2);

  // Filter by time_slot
  const bySlot = await agentA.get("/api/readings").query({ time_slot: "after_breakfast" });
  assert.equal(bySlot.status, 200);
  assert.equal(bySlot.body.readings.length, 1);
  assert.equal(bySlot.body.readings[0].id, createRecent.body.reading.id);

  // Filter by period=month excludes 40-day-old reading
  const byMonth = await agentA.get("/api/readings").query({ period: "month" });
  assert.equal(byMonth.status, 200);
  assert.equal(byMonth.body.readings.length, 3);

  // Filter by date + time_slot
  const combined = await agentA
    .get("/api/readings")
    .query({ date: today, time_slot: "morning_fasting" });
  assert.equal(combined.status, 200);
  assert.equal(combined.body.readings.length, 1);
  assert.equal(combined.body.readings[0].id, createMorning.body.reading.id);

  // Get single reading by ID + isolation
  const getOwn = await agentA.get(`/api/readings/${createMorning.body.reading.id}`);
  assert.equal(getOwn.status, 200);
  assert.equal(getOwn.body.reading.value, 40);

  const getOther = await agentA.get(`/api/readings/${userBReadingId}`);
  assert.equal(getOther.status, 404);

  // Dashboard summary, recent, and report endpoints still work
  const summaryRes = await agentA.get("/api/readings/summary").query({ period: "month" });
  assert.equal(summaryRes.status, 200);
  assert.equal(summaryRes.body.summary.today_count, 2);

  const recentRes = await agentA.get("/api/readings/recent").query({ limit: 5 });
  assert.equal(recentRes.status, 200);
  assert.equal(recentRes.body.readings.length, 4);

  const reportRes = await agentA
    .get("/api/readings/report")
    .query({ type: "daily", date: today });
  assert.equal(reportRes.status, 200);
  assert.equal(reportRes.body.report.statistics.total, 2);

  // Update: validation check
  const invalidUpdate = await agentA
    .put(`/api/readings/${createMorning.body.reading.id}`)
    .send({
      reading_date: today,
      time_slot: "morning_fasting",
      value: 750,
    });
  assert.equal(invalidUpdate.status, 400);

  // Update: duplicate slot+date conflict returns 409
  const conflictUpdate = await agentA
    .put(`/api/readings/${createMorning.body.reading.id}`)
    .send({
      reading_date: today,
      time_slot: "after_dinner",
      value: 110,
    });
  assert.equal(conflictUpdate.status, 409);

  // Update: cannot update another user's reading
  const crossUserUpdate = await agentA
    .put(`/api/readings/${userBReadingId}`)
    .send({
      reading_date: today,
      time_slot: "morning_fasting",
      value: 200,
    });
  assert.equal(crossUserUpdate.status, 404);

  // Update: valid update on same slot & different value succeeds and affects ONLY that specific record
  const targetId = createMorning.body.reading.id;
  const validUpdate = await agentA
    .put(`/api/readings/${targetId}`)
    .send({
      reading_date: today,
      time_slot: "morning_fasting",
      value: 102,
    });
  assert.equal(validUpdate.status, 200);
  assert.equal(validUpdate.body.reading.id, targetId);
  assert.equal(validUpdate.body.reading.value, 102);

  const afterUpdateList = await agentA.get("/api/readings");
  assert.equal(afterUpdateList.status, 200);
  assert.deepEqual(
    afterUpdateList.body.readings.map((r) => ({
      id: r.id,
      reading_date: r.reading_date,
      time_slot: r.time_slot,
      value: r.value,
    })),
    [
      { id: createDinner.body.reading.id, reading_date: today, time_slot: "after_dinner", value: 600 },
      { id: targetId, reading_date: today, time_slot: "morning_fasting", value: 102 },
      { id: createRecent.body.reading.id, reading_date: twoDaysAgo, time_slot: "after_breakfast", value: 118 },
      { id: createOld.body.reading.id, reading_date: fortyDaysAgo, time_slot: "after_lunch", value: 145 },
    ],
  );

  // Delete: cannot delete another user's reading
  const crossUserDelete = await agentA.delete(`/api/readings/${userBReadingId}`);
  assert.equal(crossUserDelete.status, 404);

  // Verify User B's reading is untouched
  const userBList = await agentB.get("/api/readings");
  assert.equal(userBList.status, 200);
  assert.equal(userBList.body.readings.length, 1);
  assert.equal(userBList.body.readings[0].id, userBReadingId);
  assert.equal(userBList.body.readings[0].value, 95);

  // Delete a specific non-first reading and verify ONLY that specific record is removed
  const deleteTargetId = createRecent.body.reading.id;
  const deleteRes = await agentA.delete(`/api/readings/${deleteTargetId}`);
  assert.equal(deleteRes.status, 200);

  const afterDeleteGet = await agentA.get(`/api/readings/${deleteTargetId}`);
  assert.equal(afterDeleteGet.status, 404);

  const afterDeleteList = await agentA.get("/api/readings");
  assert.equal(afterDeleteList.status, 200);
  assert.deepEqual(
    afterDeleteList.body.readings.map((r) => ({
      id: r.id,
      reading_date: r.reading_date,
      time_slot: r.time_slot,
      value: r.value,
    })),
    [
      { id: createDinner.body.reading.id, reading_date: today, time_slot: "after_dinner", value: 600 },
      { id: targetId, reading_date: today, time_slot: "morning_fasting", value: 102 },
      { id: createOld.body.reading.id, reading_date: fortyDaysAgo, time_slot: "after_lunch", value: 145 },
    ],
  );
});

test("supports pagination with LIMIT/OFFSET for more than 8 readings, filters, and user isolation", async () => {
  // User A currently has 3 readings from previous test; add 8 more across recent days => 11 total
  const addedReadings = [];
  for (let i = 1; i <= 8; i += 1) {
    const res = await agentA.post("/api/readings").send({
      reading_date: formatOffsetDate(i + 2),
      time_slot: i % 2 === 0 ? "after_lunch" : "morning_fasting",
      value: 100 + i,
    });
    assert.equal(res.status, 201);
    addedReadings.push(res.body.reading);
  }

  // Invalid page/limit rejected with 400
  for (const query of [
    { page: 0, limit: 8 },
    { page: -1, limit: 8 },
    { page: "abc", limit: 8 },
    { page: 1, limit: 0 },
    { page: 1, limit: 201 },
  ]) {
    const badRes = await agentA.get("/api/readings").query(query);
    assert.equal(badRes.status, 400);
  }

  // Page 1 (default limit 8): returns 8 newest readings for User A
  const page1Res = await agentA.get("/api/readings").query({ page: 1, limit: 8 });
  assert.equal(page1Res.status, 200);
  assert.equal(page1Res.body.totalRecords, 11);
  assert.equal(page1Res.body.totalPages, 2);
  assert.equal(page1Res.body.currentPage, 1);
  assert.equal(page1Res.body.readings.length, 8);

  // Page 2: returns remaining 3 oldest readings for User A
  const page2Res = await agentA.get("/api/readings").query({ page: 2, limit: 8 });
  assert.equal(page2Res.status, 200);
  assert.equal(page2Res.body.totalRecords, 11);
  assert.equal(page2Res.body.totalPages, 2);
  assert.equal(page2Res.body.currentPage, 2);
  assert.equal(page2Res.body.readings.length, 3);

  // Page 1 and Page 2 are disjoint and strictly newest-first
  const page1Ids = new Set(page1Res.body.readings.map((r) => r.id));
  const page2Ids = new Set(page2Res.body.readings.map((r) => r.id));
  for (const id of page2Ids) {
    assert.equal(page1Ids.has(id), false);
  }
  assert.ok(
    page1Res.body.readings[page1Res.body.readings.length - 1].reading_date >=
      page2Res.body.readings[0].reading_date,
  );

  // Filters work together with pagination
  const slotFilteredRes = await agentA
    .get("/api/readings")
    .query({ page: 1, limit: 8, time_slot: "after_lunch" });
  assert.equal(slotFilteredRes.status, 200);
  assert.equal(slotFilteredRes.body.totalRecords, 5);
  assert.equal(slotFilteredRes.body.totalPages, 1);
  assert.equal(slotFilteredRes.body.currentPage, 1);
  assert.equal(slotFilteredRes.body.readings.length, 5);

  // User B's pagination remains isolated to User B's 1 reading
  const userBPage1 = await agentB.get("/api/readings").query({ page: 1, limit: 8 });
  assert.equal(userBPage1.status, 200);
  assert.equal(userBPage1.body.totalRecords, 1);
  assert.equal(userBPage1.body.totalPages, 1);
  assert.equal(userBPage1.body.currentPage, 1);
  assert.equal(userBPage1.body.readings.length, 1);
});

test("supports month and year filtering for monthly chart data", async () => {
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const currentMonth = now.getUTCMonth() + 1;
  const currentMonthPrefix = `${currentYear}-${String(currentMonth).padStart(2, "0")}`;

  // Reject invalid or incomplete month/year params
  for (const badQuery of [
    { month: 12 },
    { year: 2026 },
    { month: 13, year: 2026 },
    { month: 0, year: 2026 },
    { month: 6, year: 1800 },
  ]) {
    const badRes = await agentA.get("/api/readings").query(badQuery);
    assert.equal(badRes.status, 400);
  }

  // Current month returns only User A's readings in that calendar month
  const currentMonthRes = await agentA
    .get("/api/readings")
    .query({ month: currentMonth, year: currentYear, limit: 200 });
  assert.equal(currentMonthRes.status, 200);
  assert.ok(currentMonthRes.body.readings.length >= 2);
  for (const reading of currentMonthRes.body.readings) {
    assert.ok(reading.reading_date.startsWith(currentMonthPrefix));
  }

  // Empty month returns an empty array cleanly
  const emptyMonthRes = await agentA
    .get("/api/readings")
    .query({ month: 1, year: currentYear - 2, limit: 200 });
  assert.equal(emptyMonthRes.status, 200);
  assert.equal(emptyMonthRes.body.readings.length, 0);
  assert.equal(emptyMonthRes.body.totalRecords, 0);
});
