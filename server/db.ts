import { and, desc, eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { Email, Email as EmailType, InsertEmail, InsertUser, InsertUserSettings, emails, users, userSettings, emailStats, EmailStats } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Get all non-dismissed emails for a user, ordered by received date (newest first).
 */
export async function getUserBriefings(userId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(emails)
    .where(and(eq(emails.userId, userId), eq(emails.dismissed, 0)))
    .orderBy(desc(emails.receivedAt))
    .limit(limit)
    .offset(offset);
}

/**
 * Insert a new email manually.
 */
export async function insertEmail(email: InsertEmail) {
  const db = await getDb();
  if (!db) return undefined;

  try {
    const result = await db.insert(emails).values(email);
    return result[0];
  } catch (error) {
    console.error("[Database] Failed to insert email:", error);
    return undefined;
  }
}

/**
 * Get a single email by ID (for detail view).
 */
export async function getEmailById(emailId: number, userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(emails)
    .where(and(eq(emails.id, emailId), eq(emails.userId, userId)))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Mark an email as dismissed.
 */
export async function dismissEmail(emailId: number, userId: number) {
  const db = await getDb();
  if (!db) return false;

  try {
    await db
      .update(emails)
      .set({ dismissed: 1 })
      .where(and(eq(emails.id, emailId), eq(emails.userId, userId)));
    return true;
  } catch (error) {
    console.error("[Database] Failed to dismiss email:", error);
    return false;
  }
}

/**
 * Get or create user settings.
 */
export async function getUserSettings(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(userSettings)
    .where(eq(userSettings.userId, userId))
    .limit(1);

  if (result.length > 0) {
    return result[0];
  }

  // Create default settings
  try {
    await db.insert(userSettings).values({
      userId,
      checkFrequency: "0 */15 * * * *", // Every 15 minutes
      keywords: JSON.stringify([]),
      vipSenders: JSON.stringify([]),
    });

    const newResult = await db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, userId))
      .limit(1);

    return newResult.length > 0 ? newResult[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to create user settings:", error);
    return undefined;
  }
}

/**
 * Update user settings.
 */
export async function updateUserSettings(
  userId: number,
  patch: Partial<Omit<InsertUserSettings, "userId">>
) {
  const db = await getDb();
  if (!db) return false;

  try {
    await db
      .update(userSettings)
      .set(patch)
      .where(eq(userSettings.userId, userId));
    return true;
  } catch (error) {
    console.error("[Database] Failed to update user settings:", error);
    return false;
  }
}

/**
 * Store a new email briefing.
 */
export async function storeEmailBriefing(email: InsertEmail): Promise<EmailType | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  try {
    await db.insert(emails).values(email);
    const result = await db
      .select()
      .from(emails)
      .where(eq(emails.gmailMessageId, email.gmailMessageId!))
      .limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to store email briefing:", error);
    return undefined;
  }
}

/**
 * Check if an email already exists by Gmail message ID.
 */
export async function emailExists(gmailMessageId: string): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  const result = await db
    .select({ id: emails.id })
    .from(emails)
    .where(eq(emails.gmailMessageId, gmailMessageId))
    .limit(1);

  return result.length > 0;
}

/**
 * Get email statistics for a user.
 */
export async function getUserEmailStats(userId: number): Promise<EmailStats | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(emailStats)
    .where(eq(emailStats.userId, userId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Archive an email.
 */
export async function archiveEmail(emailId: number, userId: number) {
  const db = await getDb();
  if (!db) return false;

  try {
    await db
      .update(emails)
      .set({ archived: 1 })
      .where(and(eq(emails.id, emailId), eq(emails.userId, userId)));
    return true;
  } catch (error) {
    console.error("[Database] Failed to archive email:", error);
    return false;
  }
}

/**
 * Mark email as read.
 */
export async function markEmailAsRead(emailId: number, userId: number) {
  const db = await getDb();
  if (!db) return false;

  try {
    await db
      .update(emails)
      .set({ read: 1 })
      .where(and(eq(emails.id, emailId), eq(emails.userId, userId)));
    return true;
  } catch (error) {
    console.error("[Database] Failed to mark email as read:", error);
    return false;
  }
}

/**
 * Get archived emails for a user.
 */
export async function getArchivedEmails(userId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(emails)
    .where(and(eq(emails.userId, userId), eq(emails.archived, 1)))
    .orderBy(desc(emails.receivedAt))
    .limit(limit)
    .offset(offset);
}

/**
 * Get unread emails count for a user.
 */
export async function getUnreadCount(userId: number): Promise<number> {
  const db = await getDb();
  if (!db) return 0;

  const result = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(emails)
    .where(and(
      eq(emails.userId, userId),
      eq(emails.read, 0),
      eq(emails.dismissed, 0)
    ));

  return result[0]?.count ?? 0;
}

/**
 * Restore an archived email.
 */
export async function restoreArchivedEmail(emailId: number, userId: number) {
  const db = await getDb();
  if (!db) return false;

  try {
    await db
      .update(emails)
      .set({ archived: 0 })
      .where(and(eq(emails.id, emailId), eq(emails.userId, userId)));
    return true;
  } catch (error) {
    console.error("[Database] Failed to restore email:", error);
    return false;
  }
}

// Email credentials helpers
export async function saveEmailCredentials(userId: number, credentials: {
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPassword?: string;
  googleClientId?: string;
  googleClientSecret?: string;
  googleRefreshToken?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { emailCredentials } = await import("../drizzle/schema");
  
  return db.insert(emailCredentials).values({
    userId,
    ...credentials,
  }).onDuplicateKeyUpdate({
    set: credentials,
  });
}

export async function getEmailCredentials(userId: number) {
  const db = await getDb();
  if (!db) return null;

  const { emailCredentials } = await import("../drizzle/schema");
  const result = await db.select().from(emailCredentials).where(
    (await import("drizzle-orm")).eq(emailCredentials.userId, userId)
  ).limit(1);

  return result.length > 0 ? result[0] : null;
}
