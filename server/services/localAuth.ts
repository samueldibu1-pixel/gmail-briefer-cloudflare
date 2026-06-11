import * as crypto from "crypto";
import * as db from "../db";

/**
 * Local authentication service for Cloudflare deployment
 * Replaces Manus OAuth with simple JWT-based auth
 */

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-key-change-in-production";
const TOKEN_EXPIRY = 7 * 24 * 60 * 60 * 1000; // 7 days

/**
 * Hash a password using SHA256
 */
export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + JWT_SECRET).digest("hex");
}

/**
 * Create a simple JWT token
 */
export function createToken(userId: string): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({
      userId,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + TOKEN_EXPIRY / 1000,
    })
  ).toString("base64url");

  const signature = crypto
    .createHmac("sha256", JWT_SECRET)
    .update(`${header}.${payload}`)
    .digest("base64url");

  return `${header}.${payload}.${signature}`;
}

/**
 * Verify and decode a JWT token
 */
export function verifyToken(token: string): { userId: string } | null {
  try {
    const [header, payload, signature] = token.split(".");

    // Verify signature
    const expectedSignature = crypto
      .createHmac("sha256", JWT_SECRET)
      .update(`${header}.${payload}`)
      .digest("base64url");

    if (signature !== expectedSignature) {
      return null;
    }

    // Decode payload
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString());

    // Check expiry
    if (decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return { userId: decoded.userId };
  } catch {
    return null;
  }
}

/**
 * Register a new user
 */
export async function registerUser(email: string, password: string, name: string) {
  const hashedPassword = hashPassword(password);

  // Check if user already exists
  const existing = await db.getUserByEmail(email);
  if (existing) {
    throw new Error("User already exists");
  }

  // Create user
  const user = await db.createUser({
    email,
    name,
    passwordHash: hashedPassword,
    loginMethod: "local",
  });

  return user;
}

/**
 * Authenticate user with email and password
 */
export async function authenticateUser(email: string, password: string) {
  const user = await db.getUserByEmail(email);
  if (!user) {
    throw new Error("Invalid email or password");
  }

  const hashedPassword = hashPassword(password);
  if (user.passwordHash !== hashedPassword) {
    throw new Error("Invalid email or password");
  }

  return user;
}
