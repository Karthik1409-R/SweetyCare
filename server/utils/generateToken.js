import jwt from "jsonwebtoken";

export const authCookieName = "sweety_auth";
const tokenLifetimeSeconds = 7 * 24 * 60 * 60;

const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  path: "/",
  maxAge: tokenLifetimeSeconds * 1000,
};

function getJwtSecret() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET must be configured in server/.env.");
  }
  return process.env.JWT_SECRET;
}

export function generateToken(userId) {
  return jwt.sign({ sub: String(userId) }, getJwtSecret(), {
    expiresIn: tokenLifetimeSeconds,
  });
}

export function setAuthCookie(res, token) {
  res.cookie(authCookieName, token, cookieOptions);
}

export function clearAuthCookie(res) {
  const { maxAge: _maxAge, ...clearOptions } = cookieOptions;
  res.clearCookie(authCookieName, clearOptions);
}

export function verifyToken(token) {
  return jwt.verify(token, getJwtSecret());
}
