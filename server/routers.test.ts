import { describe, it, expect, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import type { User } from "../drizzle/schema";

// Mock database functions
vi.mock("./db", () => ({
  getUserBriefings: vi.fn(async () => [
    {
      id: 1,
      sender: "test@example.com",
      senderName: "Test User",
      subject: "Test Email",
      summary: "This is a test email summary",
      importance: "important",
      receivedAt: new Date(),
    },
  ]),
  getEmailById: vi.fn(async (id: number, userId: number) => ({
    id,
    sender: "test@example.com",
    senderName: "Test User",
    subject: "Test Email",
    body: "Full email body content",
    summary: "Test summary",
    keyActions: JSON.stringify(["Action 1", "Action 2"]),
    importance: "important",
    receivedAt: new Date(),
  })),
  dismissEmail: vi.fn(async () => true),
  getUserSettings: vi.fn(async () => ({
    checkFrequency: "0 */15 * * * *",
    keywords: "[]",
    vipSenders: "[]",
  })),
  updateUserSettings: vi.fn(async () => true),
}));

function createMockContext(user: User | null = null): TrpcContext {
  return {
    user: user || {
      id: 1,
      openId: "test-user",
      email: "test@example.com",
      name: "Test User",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: {},
    } as any,
    res: {
      clearCookie: vi.fn(),
    } as any,
  };
}

describe("briefings router", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeEach(() => {
    const ctx = createMockContext();
    caller = appRouter.createCaller(ctx);
  });

  describe("briefings.list", () => {
    it("should return list of briefings", async () => {
      const result = await caller.briefings.list({});
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });

    it("should filter by importance", async () => {
      const result = await caller.briefings.list({ importance: "important" });
      expect(Array.isArray(result)).toBe(true);
      if (result.length > 0) {
        expect(result[0].importance).toBe("important");
      }
    });

    it("should filter by keyword", async () => {
      const result = await caller.briefings.list({ keyword: "test" });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should respect limit parameter", async () => {
      const result = await caller.briefings.list({ limit: 10 });
      expect(result.length).toBeLessThanOrEqual(10);
    });
  });

  describe("briefings.detail", () => {
    it("should return email details", async () => {
      const result = await caller.briefings.detail({ id: 1 });
      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("subject");
      expect(result).toHaveProperty("summary");
      expect(result).toHaveProperty("keyActions");
      expect(Array.isArray(result.keyActions)).toBe(true);
    });
  });

  describe("briefings.dismiss", () => {
    it("should dismiss an email", async () => {
      const result = await caller.briefings.dismiss({ id: 1 });
      expect(result).toEqual({ success: true });
    });
  });
});

describe("settings router", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeEach(() => {
    const ctx = createMockContext();
    caller = appRouter.createCaller(ctx);
  });

  describe("settings.get", () => {
    it("should return user settings", async () => {
      const result = await caller.settings.get();
      expect(result).toHaveProperty("checkFrequency");
      expect(result).toHaveProperty("keywords");
      expect(result).toHaveProperty("vipSenders");
      expect(Array.isArray(result.keywords)).toBe(true);
      expect(Array.isArray(result.vipSenders)).toBe(true);
    });
  });

  describe("settings.update", () => {
    it("should update settings", async () => {
      const result = await caller.settings.update({
        checkFrequency: "0 */5 * * * *",
        keywords: ["urgent", "review"],
        vipSenders: ["boss@example.com"],
      });
      expect(result).toEqual({ success: true });
    });

    it("should handle partial updates", async () => {
      const result = await caller.settings.update({
        keywords: ["test"],
      });
      expect(result).toEqual({ success: true });
    });
  });
});

describe("auth router", () => {
  it("should return current user", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.me();
    expect(result).toHaveProperty("id");
    expect(result).toHaveProperty("email");
  });

  it("should handle logout", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result).toEqual({ success: true });
  });
});
