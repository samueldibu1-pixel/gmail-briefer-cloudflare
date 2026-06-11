/**
 * Database helpers for local authentication
 * Extends server/db.ts with local auth specific queries
 */

import { db as database } from "./db";
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";

export async function getUserByEmail(email: string) {
  const result = await database.select().from(users).where(eq(users.email, email)).limit(1);
  return result[0] || null;
}

export async function getUserById(id: number) {
  const result = await database.select().from(users).where(eq(users.id, id)).limit(1);
  return result[0] || null;
}

export async function createUser(data: {
  email: string;
  name: string;
  passwordHash: string;
  loginMethod: string;
}) {
  const result = await database.insert(users).values({
    email: data.email,
    name: data.name,
    passwordHash: data.passwordHash,
    loginMethod: data.loginMethod,
    lastSignedIn: new Date(),
  });

  return getUserByEmail(data.email);
}

export async function updateUserLastSignedIn(userId: number) {
  await database.update(users).set({ lastSignedIn: new Date() }).where(eq(users.id, userId));
}
