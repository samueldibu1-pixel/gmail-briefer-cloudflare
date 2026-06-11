/**
 * Rule-based importance scoring for emails
 * No AI/LLM required - works offline and free
 */

export type ImportanceLevel = "urgent" | "important" | "normal";

interface ScoringRules {
  vipSenders?: string[];
  keywords?: string[];
}

/**
 * Score email importance based on rules
 */
export function scoreImportance(
  subject: string,
  body: string,
  sender: string,
  rules: ScoringRules
): ImportanceLevel {
  let score = 0;

  // VIP sender check (highest priority)
  if (rules.vipSenders?.some((vip) => sender.toLowerCase().includes(vip.toLowerCase()))) {
    score += 100;
  }

  // Urgent keywords in subject
  const urgentKeywords = [
    "urgent",
    "asap",
    "critical",
    "emergency",
    "immediate",
    "action required",
    "deadline",
    "overdue",
  ];
  if (urgentKeywords.some((kw) => subject.toLowerCase().includes(kw))) {
    score += 50;
  }

  // Important keywords in subject
  const importantKeywords = [
    "important",
    "attention",
    "required",
    "approval",
    "decision",
    "meeting",
    "project",
    "update",
  ];
  if (importantKeywords.some((kw) => subject.toLowerCase().includes(kw))) {
    score += 30;
  }

  // Custom keywords from user settings
  if (rules.keywords) {
    const customMatches = rules.keywords.filter(
      (kw) =>
        subject.toLowerCase().includes(kw.toLowerCase()) ||
        body.toLowerCase().includes(kw.toLowerCase())
    );
    score += customMatches.length * 20;
  }

  // Check for question marks (likely needs response)
  if (subject.includes("?") || body.includes("?")) {
    score += 15;
  }

  // Check for exclamation marks (emphasis)
  if (subject.includes("!")) {
    score += 10;
  }

  // Determine importance level
  if (score >= 100) {
    return "urgent";
  } else if (score >= 40) {
    return "important";
  } else {
    return "normal";
  }
}

/**
 * Generate a simple summary (no AI)
 */
export function generateSummary(subject: string, body: string): string {
  // Extract first 200 characters or first sentence
  const lines = body.split("\n").filter((line) => line.trim());
  const firstLine = lines[0] || body;

  if (firstLine.length > 200) {
    return firstLine.substring(0, 197) + "...";
  }

  return firstLine || subject;
}

/**
 * Extract key action items (simple heuristic)
 */
export function extractKeyActions(body: string): string[] {
  const actions: string[] = [];

  // Look for action-oriented lines
  const lines = body.split("\n");
  const actionKeywords = [
    "please",
    "can you",
    "could you",
    "would you",
    "need to",
    "must",
    "should",
    "action",
    "todo",
    "task",
  ];

  for (const line of lines) {
    const trimmed = line.trim();
    if (
      trimmed &&
      actionKeywords.some((kw) => trimmed.toLowerCase().includes(kw)) &&
      trimmed.length < 150
    ) {
      actions.push(trimmed);
    }
  }

  return actions.slice(0, 3); // Return top 3 actions
}
