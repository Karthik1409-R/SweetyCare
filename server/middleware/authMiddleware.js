import { pool } from "../config/db.js";
import {
  authCookieName,
  clearAuthCookie,
  verifyToken,
} from "../utils/generateToken.js";

function unauthorized(res) {
  clearAuthCookie(res);
  return res.status(401).json({
    success: false,
    message: "Please sign in to continue.",
  });
}

export async function requireAuth(req, res, next) {
  const token = req.cookies?.[authCookieName];
  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Please sign in to continue.",
    });
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    return unauthorized(res);
  }

  if (!payload || typeof payload !== "object" || !payload.sub) {
    return unauthorized(res);
  }

  try {
    const result = await pool.query(
      "SELECT id, name, email, created_at FROM users WHERE id = $1",
      [payload.sub],
    );
    if (result.rowCount !== 1) {
      return unauthorized(res);
    }

    req.user = result.rows[0];
    return next();
  } catch (error) {
    console.error("Session verification failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to verify your session right now.",
    });
  }
}
