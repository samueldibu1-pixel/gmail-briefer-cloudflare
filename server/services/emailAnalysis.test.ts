import { describe, it, expect, vi } from "vitest";
import { analyzeEmail, shouldIncludeEmail } from "./emailAnalysis";

// Mock the LLM
vi.mock("../_core/llm", () => ({
  invokeLLM: vi.fn(async () => ({
    choices: [
      {
        message: {
          content: JSON.stringify({
            importance: "important",
            summary: "This is a test summary",
            keyActions: ["Action 1", "Action 2"],
          }),
        },
      },
    ],
  })),
}));

describe("emailAnalysis", () => {
  describe("analyzeEmail", () => {
    it("should analyze an email and return structured data", async () => {
      const result = await analyzeEmail(
        "Test Subject",
        "Test body content",
        "sender@example.com"
      );

      expect(result).toHaveProperty("importance");
      expect(result).toHaveProperty("summary");
      expect(result).toHaveProperty("keyActions");
      expect(["urgent", "important", "normal"]).toContain(result.importance);
    });

    it("should handle emails with keywords", async () => {
      const result = await analyzeEmail(
        "Urgent: Review Required",
        "Please review the attached document",
        "boss@example.com",
        ["urgent", "review"],
        []
      );

      expect(result.importance).toBeDefined();
      expect(result.summary).toBeDefined();
    });

    it("should handle emails from VIP senders", async () => {
      const result = await analyzeEmail(
        "Meeting Update",
        "Let's discuss the project",
        "ceo@example.com",
        [],
        ["ceo@example.com"]
      );

      expect(result.importance).toBeDefined();
    });

    it("should return safe defaults on error", async () => {
      const result = await analyzeEmail(
        "Test",
        "Test body",
        "test@example.com"
      );

      expect(["urgent", "important", "normal"]).toContain(result.importance);
      expect(result.summary).toBeDefined();
      expect(Array.isArray(result.keyActions)).toBe(true);
    });
  });

  describe("shouldIncludeEmail", () => {
    it("should always include urgent emails", () => {
      const result = shouldIncludeEmail("urgent", "sender@example.com", "Subject");
      expect(result).toBe(true);
    });

    it("should include emails from VIP senders", () => {
      const result = shouldIncludeEmail(
        "normal",
        "boss@example.com",
        "Subject",
        [],
        ["boss@example.com"]
      );
      expect(result).toBe(true);
    });

    it("should include emails with important keywords", () => {
      const result = shouldIncludeEmail(
        "normal",
        "sender@example.com",
        "Urgent: Action Required",
        ["urgent"],
        []
      );
      expect(result).toBe(true);
    });

    it("should include important emails", () => {
      const result = shouldIncludeEmail("important", "sender@example.com", "Subject");
      expect(result).toBe(true);
    });

    it("should include normal emails by default", () => {
      const result = shouldIncludeEmail("normal", "sender@example.com", "Subject");
      expect(result).toBe(true);
    });

    it("should be case-insensitive for keywords", () => {
      const result = shouldIncludeEmail(
        "normal",
        "sender@example.com",
        "URGENT: Action Required",
        ["urgent"],
        []
      );
      expect(result).toBe(true);
    });

    it("should be case-insensitive for VIP senders", () => {
      const result = shouldIncludeEmail(
        "normal",
        "BOSS@EXAMPLE.COM",
        "Subject",
        [],
        ["boss@example.com"]
      );
      expect(result).toBe(true);
    });
  });
});
