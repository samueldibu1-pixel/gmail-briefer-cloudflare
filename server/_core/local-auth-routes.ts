/**
 * Local authentication routes for Cloudflare deployment
 * Replaces Manus OAuth with simple JWT-based auth
 */

import type { Express, Request, Response } from "express";
import { createToken, verifyToken, registerUser, authenticateUser } from "../services/localAuth";
import { updateUserLastSignedIn } from "../db-local-auth";
import { getSessionCookieOptions } from "./cookies";

const COOKIE_NAME = "session";

export function registerLocalAuthRoutes(app: Express) {
  /**
   * POST /api/auth/register
   * Register a new user
   */
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const { email, password, name } = req.body;

      if (!email || !password || !name) {
        res.status(400).json({ error: "email, password, and name are required" });
        return;
      }

      const user = await registerUser(email, password, name);
      const token = createToken(String(user.id));

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });

      res.json({ success: true, user: { id: user.id, email: user.email, name: user.name } });
    } catch (error) {
      console.error("[Auth] Registration failed", error);
      res.status(400).json({ error: (error as Error).message });
    }
  });

  /**
   * POST /api/auth/login
   * Authenticate user and create session
   */
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({ error: "email and password are required" });
        return;
      }

      const user = await authenticateUser(email, password);
      await updateUserLastSignedIn(user.id);

      const token = createToken(String(user.id));

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });

      res.json({ success: true, user: { id: user.id, email: user.email, name: user.name } });
    } catch (error) {
      console.error("[Auth] Login failed", error);
      res.status(401).json({ error: (error as Error).message });
    }
  });

  /**
   * POST /api/auth/logout
   * Clear session cookie
   */
  app.post("/api/auth/logout", (req: Request, res: Response) => {
    res.clearCookie(COOKIE_NAME);
    res.json({ success: true });
  });

  /**
   * GET /api/auth/me
   * Get current user from token
   */
  app.get("/api/auth/me", async (req: Request, res: Response) => {
    try {
      const token = req.cookies[COOKIE_NAME];
      if (!token) {
        res.status(401).json({ error: "Not authenticated" });
        return;
      }

      const decoded = verifyToken(token);
      if (!decoded) {
        res.status(401).json({ error: "Invalid token" });
        return;
      }

      // Import here to avoid circular dependency
      const { getUserById } = await import("../db-local-auth");
      const user = await getUserById(parseInt(decoded.userId));

      if (!user) {
        res.status(404).json({ error: "User not found" });
        return;
      }

      res.json({ user: { id: user.id, email: user.email, name: user.name } });
    } catch (error) {
      console.error("[Auth] Get me failed", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
}

/**
 * Extract user from request token
 */
export async function extractUserFromRequest(req: Request) {
  try {
    const token = req.cookies[COOKIE_NAME];
    if (!token) return null;

    const decoded = verifyToken(token);
    if (!decoded) return null;

    const { getUserById } = await import("../db-local-auth");
    return await getUserById(parseInt(decoded.userId));
  } catch {
    return null;
  }
}
