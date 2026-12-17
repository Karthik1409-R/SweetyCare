import bcrypt from "bcrypt";
import { pool } from "../config/db.js";
import {
  clearAuthCookie,
  generateToken,
  setAuthCookie,
} from "../utils/generateToken.js";

const publicUserFields = "id, name, email, created_at";

export async function signup(req, res) {
  const { name, email, password } = req.validatedBody;

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING ${publicUserFields}`,
      [name, email, passwordHash],
    );
    const user = result.rows[0];

    return res.status(201).json({
      success: true,
      message: "Your account has been created.",
      user,
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    console.error("Signup failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to create your account right now.",
    });
  }
}

export async function signin(req, res) {
  const { email, password } = req.validatedBody;

  try {
    const result = await pool.query(
      `SELECT id, name, email, password_hash, created_at
       FROM users
       WHERE lower(email) = $1
       LIMIT 1`,
      [email],
    );
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({
        success: false,
        message: "Email or password is incorrect.",
      });
    }

    setAuthCookie(res, generateToken(user.id));
    return res.json({
      success: true,
      message: "You are signed in.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        created_at: user.created_at,
      },
    });
  } catch (error) {
    console.error("Signin failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to sign in right now.",
    });
  }
}

export function getSession(req, res) {
  return res.json({ success: true, user: req.user });
}

export async function updateProfile(req, res) {
  const { name, email } = req.validatedBody;

  try {
    const existing = await pool.query(
      "SELECT id FROM users WHERE lower(email) = $1 AND id <> $2 LIMIT 1",
      [email, req.user.id],
    );
    if (existing.rowCount > 0) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const result = await pool.query(
      `UPDATE users
       SET name = $1, email = $2
       WHERE id = $3
       RETURNING ${publicUserFields}`,
      [name, email, req.user.id],
    );

    if (result.rowCount !== 1) {
      return res.status(404).json({
        success: false,
        message: "Account not found.",
      });
    }

    return res.json({
      success: true,
      message: "Profile updated successfully.",
      user: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    console.error("Profile update failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to update your profile right now.",
    });
  }
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.validatedBody;

  try {
    const result = await pool.query(
      "SELECT password_hash FROM users WHERE id = $1 LIMIT 1",
      [req.user.id],
    );
    const user = result.rows[0];
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found.",
      });
    }

    const matches = await bcrypt.compare(currentPassword, user.password_hash);
    if (!matches) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    const newHash = await bcrypt.hash(newPassword, 12);
    await pool.query(
      "UPDATE users SET password_hash = $1 WHERE id = $2",
      [newHash, req.user.id],
    );

    return res.json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (error) {
    console.error("Password update failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to update your password right now.",
    });
  }
}

export function logout(_req, res) {
  clearAuthCookie(res);
  return res.json({ success: true, message: "You are signed out." });
}
