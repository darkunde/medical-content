// ---------------------------------------------------------------------------
// Authentication primitives — password hashing + a stateless signed session
// cookie. Uses only Node's built-in `crypto`, so there are no native deps to
// compile and nothing to sign up for.
// ---------------------------------------------------------------------------
import crypto from "crypto";
import { cookies } from "next/headers";
import { getUser } from "./db";

const SECRET = process.env.AUTH_SECRET || "dev-insecure-secret-change-me";
export const COOKIE_NAME = "medvoice_session";
export const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

// ---- passwords (scrypt) ----------------------------------------------------
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash };
}

export function verifyPassword(password, salt, hash) {
  const test = crypto.scryptSync(password, salt, 64);
  const known = Buffer.from(hash, "hex");
  return test.length === known.length && crypto.timingSafeEqual(test, known);
}

// ---- signed token (HMAC, JWT-ish but tiny) ---------------------------------
function sign(body) {
  return crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
}

export function createToken(user) {
  const payload = {
    uid: user.id,
    hid: user.hospitalId,
    role: user.role,
    name: user.name,
    exp: Math.floor(Date.now() / 1000) + COOKIE_MAX_AGE,
  };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function verifyToken(token) {
  if (!token || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  const expected = sign(body);
  if (!sig || sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  let payload;
  try {
    payload = JSON.parse(Buffer.from(body, "base64url").toString());
  } catch {
    return null;
  }
  if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
  return payload;
}

// Options used when writing the cookie onto a NextResponse.
export function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  };
}

// ---- current user ----------------------------------------------------------
// Reads + verifies the cookie and loads the full user record. Returns null if
// not authenticated. Safe to call from route handlers and server components.
export async function getCurrentUser() {
  const token = cookies().get(COOKIE_NAME)?.value;
  const payload = verifyToken(token);
  if (!payload) return null;
  const user = await getUser(payload.uid);
  return user || null;
}

// Strip secrets before sending a user to the browser.
export function publicUser(user) {
  if (!user) return null;
  const { salt, hash, ...rest } = user;
  return rest;
}

// Warn loudly if the deployer forgot to set a real secret in production.
export function authSecretIsDefault() {
  return SECRET === "dev-insecure-secret-change-me";
}
