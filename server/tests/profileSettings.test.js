import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import request from "supertest";
import app from "../app.js";
import { pool } from "../config/db.js";

const runId = randomUUID();
const userAEmail = `profile-a-${runId}@example.invalid`;
const userBEmail = `profile-b-${runId}@example.invalid`;
const initialPassword = "InitialPassword123!";
const updatedPassword = "UpdatedPassword456!";

let agentA;
let agentB;
let userAId;
let userBId;

async function signupAndSignin(email, name) {
  const agent = request.agent(app);
  const signupRes = await agent.post("/api/auth/signup").send({
    name,
    email,
    password: initialPassword,
    confirmPassword: initialPassword,
  });
  assert.equal(signupRes.status, 201);

  const signinRes = await agent.post("/api/auth/signin").send({
    email,
    password: initialPassword,
  });
  assert.equal(signinRes.status, 200);
  return { agent, userId: signinRes.body.user.id };
}

before(async () => {
  const a = await signupAndSignin(userAEmail, "Profile User A");
  const b = await signupAndSignin(userBEmail, "Profile User B");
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

test("rejects unauthenticated access to profile and password endpoints", async () => {
  assert.equal((await request(app).get("/api/auth/me")).status, 401);
  assert.equal(
    (
      await request(app)
        .put("/api/auth/profile")
        .send({ name: "Hacker", email: "hacker@example.invalid" })
    ).status,
    401,
  );
  assert.equal(
    (
      await request(app)
        .put("/api/auth/password")
        .send({
          currentPassword: initialPassword,
          newPassword: updatedPassword,
          confirmPassword: updatedPassword,
        })
    ).status,
    401,
  );
});

test("fetches and updates own profile in PostgreSQL while isolating other users and preventing duplicate email", async () => {
  const meRes = await agentA.get("/api/auth/me");
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.user.id, userAId);
  assert.equal(meRes.body.user.name, "Profile User A");
  assert.equal(meRes.body.user.email, userAEmail);

  // Validation rejects short name / invalid email
  assert.equal(
    (await agentA.put("/api/auth/profile").send({ name: "A", email: userAEmail })).status,
    400,
  );
  assert.equal(
    (await agentA.put("/api/auth/profile").send({ name: "Valid Name", email: "not-an-email" }))
      .status,
    400,
  );

  // Rejects updating to another user's email
  const duplicateRes = await agentA.put("/api/auth/profile").send({
    name: "Profile User A",
    email: userBEmail,
  });
  assert.equal(duplicateRes.status, 409);

  // Updates own name and email permanently in PostgreSQL
  const newEmail = `profile-a-updated-${runId}@example.invalid`;
  const updateRes = await agentA.put("/api/auth/profile").send({
    name: "Updated User A",
    email: newEmail,
  });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.body.user.id, userAId);
  assert.equal(updateRes.body.user.name, "Updated User A");
  assert.equal(updateRes.body.user.email, newEmail);

  // Re-fetch confirms persistence in PostgreSQL and User B remains untouched
  const refetchA = await agentA.get("/api/auth/me");
  assert.equal(refetchA.status, 200);
  assert.equal(refetchA.body.user.name, "Updated User A");
  assert.equal(refetchA.body.user.email, newEmail);

  const refetchB = await agentB.get("/api/auth/me");
  assert.equal(refetchB.status, 200);
  assert.equal(refetchB.body.user.name, "Profile User B");
  assert.equal(refetchB.body.user.email, userBEmail);
});

test("changes password securely with bcrypt verification", async () => {
  // Wrong current password rejected
  const wrongCurrent = await agentA.put("/api/auth/password").send({
    currentPassword: "WrongPassword999!",
    newPassword: updatedPassword,
    confirmPassword: updatedPassword,
  });
  assert.equal(wrongCurrent.status, 400);

  // Mismatched confirmation rejected
  const mismatch = await agentA.put("/api/auth/password").send({
    currentPassword: initialPassword,
    newPassword: updatedPassword,
    confirmPassword: "DifferentPassword789!",
  });
  assert.equal(mismatch.status, 400);

  // Same password rejected
  const samePass = await agentA.put("/api/auth/password").send({
    currentPassword: initialPassword,
    newPassword: initialPassword,
    confirmPassword: initialPassword,
  });
  assert.equal(samePass.status, 400);

  // Valid password update succeeds
  const changeRes = await agentA.put("/api/auth/password").send({
    currentPassword: initialPassword,
    newPassword: updatedPassword,
    confirmPassword: updatedPassword,
  });
  assert.equal(changeRes.status, 200);

  // Verify new password works on signin and old password fails
  const newEmail = `profile-a-updated-${runId}@example.invalid`;
  const oldSignin = await request(app).post("/api/auth/signin").send({
    email: newEmail,
    password: initialPassword,
  });
  assert.equal(oldSignin.status, 401);

  const newSignin = await request(app).post("/api/auth/signin").send({
    email: newEmail,
    password: updatedPassword,
  });
  assert.equal(newSignin.status, 200);
});
