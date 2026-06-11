import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).unique(),
  /** Email for local authentication */
  email: varchar("email", { length: 320 }).unique(),
  /** Password hash for local authentication */
  passwordHash: varchar("passwordHash", { length: 255 }),
  name: text("name"),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Emails table stores Gmail messages with AI-generated analysis.
 */
export const emails = mysqlTable("emails", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  gmailThreadId: varchar("gmailThreadId", { length: 255 }).notNull(),
  gmailMessageId: varchar("gmailMessageId", { length: 255 }).notNull().unique(),
  sender: varchar("sender", { length: 320 }).notNull(),
  senderName: varchar("senderName", { length: 255 }),
  subject: text("subject"),
  body: text("body"),
  importance: mysqlEnum("importance", ["urgent", "important", "normal"]).default("normal").notNull(),
  summary: text("summary"),
  keyActions: text("keyActions"), // JSON array stored as text
  receivedAt: timestamp("receivedAt").notNull(),
  dismissed: int("dismissed").default(0).notNull(), // 0 = false, 1 = true
  archived: int("archived").default(0).notNull(), // 0 = false, 1 = true
  read: int("read").default(0).notNull(), // 0 = false, 1 = true
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Email = typeof emails.$inferSelect;
export type InsertEmail = typeof emails.$inferInsert;

/**
 * User settings for email briefing preferences.
 */
export const userSettings = mysqlTable("userSettings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  checkFrequency: varchar("checkFrequency", { length: 255 }).default("0 */15 * * * *").notNull(), // 6-field cron
  keywords: text("keywords"), // JSON array of keywords
  vipSenders: text("vipSenders"), // JSON array of VIP email addresses
  scheduleCronTaskUid: varchar("scheduleCronTaskUid", { length: 65 }), // Heartbeat job UID
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserSettings = typeof userSettings.$inferSelect;
export type InsertUserSettings = typeof userSettings.$inferInsert;

/**
 * Email statistics for dashboard overview.
 */
export const emailStats = mysqlTable("emailStats", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  totalEmails: int("totalEmails").default(0).notNull(),
  urgentCount: int("urgentCount").default(0).notNull(),
  importantCount: int("importantCount").default(0).notNull(),
  normalCount: int("normalCount").default(0).notNull(),
  archivedCount: int("archivedCount").default(0).notNull(),
  unreadCount: int("unreadCount").default(0).notNull(),
  lastUpdated: timestamp("lastUpdated").defaultNow().onUpdateNow().notNull(),
});

export type EmailStats = typeof emailStats.$inferSelect;
export type InsertEmailStats = typeof emailStats.$inferInsert;
/**
 * Email credentials for SMTP and Gmail API access.
 */
export const emailCredentials = mysqlTable("emailCredentials", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  // SMTP settings
  smtpHost: varchar("smtpHost", { length: 255 }),
  smtpPort: int("smtpPort"),
  smtpUser: varchar("smtpUser", { length: 320 }),
  smtpPassword: text("smtpPassword"),
  // Gmail API settings
  googleClientId: varchar("googleClientId", { length: 255 }),
  googleClientSecret: text("googleClientSecret"),
  googleRefreshToken: text("googleRefreshToken"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EmailCredentials = typeof emailCredentials.$inferSelect;
export type InsertEmailCredentials = typeof emailCredentials.$inferInsert;
