import { invokeLLM } from "../_core/llm";

export type ImportanceLevel = "urgent" | "important" | "normal";

export interface EmailAnalysis {
  importance: ImportanceLevel;
  summary: string;
  keyActions: string[];
}

/**
 * Analyze an email to determine importance, generate summary, and extract action items.
 */
export async function analyzeEmail(
  subject: string,
  body: string,
  sender: string,
  keywords: string[] = [],
  vipSenders: string[] = []
): Promise<EmailAnalysis> {
  try {
    // Build context about user preferences
    const vipContext = vipSenders.length > 0 
      ? `VIP senders: ${vipSenders.join(", ")}. Emails from these senders should be marked as "important" or higher.`
      : "";
    
    const keywordContext = keywords.length > 0
      ? `Important keywords: ${keywords.join(", ")}. Emails containing these keywords should be marked as "important" or higher.`
      : "";

    const systemPrompt = `You are an email importance classifier and summarizer. Analyze emails and determine their importance level.

Classification rules:
- "urgent": Time-sensitive, requires immediate action, from VIP senders, or contains critical keywords
- "important": Significant but not urgent, from known contacts, or contains important keywords
- "normal": Routine, informational, or low priority

${vipContext}
${keywordContext}

Respond with a JSON object containing:
{
  "importance": "urgent" | "important" | "normal",
  "summary": "One-sentence summary of the email content",
  "keyActions": ["action 1", "action 2"] (array of 1-3 key action items if any)
}`;

    const userPrompt = `Analyze this email:

From: ${sender}
Subject: ${subject}

Body:
${body.substring(0, 2000)}`;

    const response = await invokeLLM({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "email_analysis",
          strict: true,
          schema: {
            type: "object",
            properties: {
              importance: {
                type: "string",
                enum: ["urgent", "important", "normal"],
                description: "The importance level of the email",
              },
              summary: {
                type: "string",
                description: "One-sentence summary of the email",
              },
              keyActions: {
                type: "array",
                items: { type: "string" },
                description: "Key action items extracted from the email",
              },
            },
            required: ["importance", "summary", "keyActions"],
            additionalProperties: false,
          },
        },
      },
    });

    // Parse the response
    const messageContent = response.choices[0]?.message?.content;
    if (!messageContent || typeof messageContent !== "string") {
      return {
        importance: "normal",
        summary: subject || "No subject",
        keyActions: [],
      };
    }

    let parsed;
    try {
      parsed = JSON.parse(messageContent);
    } catch (e) {
      console.error("[EmailAnalysis] Failed to parse LLM response:", e);
      return {
        importance: "normal",
        summary: subject || "No subject",
        keyActions: [],
      };
    }
    return {
      importance: parsed.importance || "normal",
      summary: parsed.summary || subject || "No subject",
      keyActions: Array.isArray(parsed.keyActions) ? parsed.keyActions : [],
    };
  } catch (error) {
    console.error("[EmailAnalysis] Error analyzing email:", error);
    // Fallback: Use rule-based analysis without AI
    console.log("[EmailAnalysis] Using fallback analysis without AI");
    return analyzeEmailFallback(subject, body, sender, keywords, vipSenders);
  }
}

/**
 * Filter emails based on user preferences.
 */
export function shouldIncludeEmail(
  importance: ImportanceLevel,
  sender: string,
  subject: string,
  keywords: string[] = [],
  vipSenders: string[] = []
): boolean {
  // Always include urgent emails
  if (importance === "urgent") return true;

  // Check if sender is in VIP list
  if (vipSenders.some(vip => sender.toLowerCase().includes(vip.toLowerCase()))) {
    return true;
  }

  // Check if any keywords are in subject or would be in body
  if (keywords.some(kw => subject.toLowerCase().includes(kw.toLowerCase()))) {
    return true;
  }

  // Include important emails and above
  if (importance === "important") return true;

  // Otherwise include (user can filter later)
  return true;
}

/**
 * Fallback email analysis without AI - uses rule-based heuristics.
 */
function analyzeEmailFallback(
  subject: string,
  body: string,
  sender: string,
  keywords: string[] = [],
  vipSenders: string[] = []
): EmailAnalysis {
  let importance: ImportanceLevel = "normal";
  const lowerSubject = subject.toLowerCase();
  const lowerBody = body.toLowerCase();
  const lowerSender = sender.toLowerCase();

  // Check if sender is VIP
  const isVipSender = vipSenders.some(vip => lowerSender.includes(vip.toLowerCase()));
  if (isVipSender) {
    importance = "important";
  }

  // Check for urgent keywords
  const urgentKeywords = ["urgent", "asap", "emergency", "critical", "immediate", "deadline", "action required"];
  if (urgentKeywords.some(kw => lowerSubject.includes(kw) || lowerBody.includes(kw))) {
    importance = "urgent";
  }

  // Check for user-defined keywords
  if (keywords.some(kw => lowerSubject.includes(kw.toLowerCase()) || lowerBody.includes(kw.toLowerCase()))) {
    importance = importance === "urgent" ? "urgent" : "important";
  }

  // Generate simple summary
  const summary = subject || "Email from " + sender;

  // Extract simple action items
  const keyActions: string[] = [];
  if (lowerBody.includes("please") || lowerBody.includes("request")) {
    keyActions.push("Review and respond");
  }
  if (lowerBody.includes("confirm") || lowerBody.includes("approve")) {
    keyActions.push("Confirmation needed");
  }
  if (lowerBody.includes("deadline") || lowerBody.includes("due")) {
    keyActions.push("Check deadline");
  }

  return {
    importance,
    summary,
    keyActions: keyActions.slice(0, 3),
  };
}

export { analyzeEmailFallback };
