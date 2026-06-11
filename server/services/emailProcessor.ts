import { fetchRecentEmails } from "./gmail";
import { analyzeEmail } from "./emailAnalysis";
import { storeEmailBriefing, emailExists, getUserSettings } from "../db";
import { InsertEmail } from "../../drizzle/schema";

/**
 * Process recent emails for a user: fetch, analyze, and store.
 */
export async function processUserEmails(userId: number): Promise<number> {
  try {
    console.log(`[EmailProcessor] Processing emails for user ${userId}`);

    // Get user settings
    const settings = await getUserSettings(userId);
    if (!settings) {
      console.warn(`[EmailProcessor] No settings found for user ${userId}`);
      return 0;
    }

    // Parse user preferences
    let keywords: string[] = [];
    let vipSenders: string[] = [];
    try {
      keywords = settings.keywords ? JSON.parse(settings.keywords) : [];
      vipSenders = settings.vipSenders ? JSON.parse(settings.vipSenders) : [];
    } catch (e) {
      console.error("[EmailProcessor] Failed to parse user settings:", e);
    }

    // Fetch recent emails from Gmail
    const gmailMessages = await fetchRecentEmails("newer_than:1d", 20);
    if (gmailMessages.length === 0) {
      console.log("[EmailProcessor] No new emails found");
      return 0;
    }

    console.log(`[EmailProcessor] Found ${gmailMessages.length} emails to process`);

    let processedCount = 0;

    // Process each email
    for (const msg of gmailMessages) {
      try {
        // Check if email already exists
        const exists = await emailExists(msg.messageId);
        if (exists) {
          console.log(`[EmailProcessor] Email ${msg.messageId} already processed, skipping`);
          continue;
        }

        // Analyze the email
        const analysis = await analyzeEmail(
          msg.subject,
          msg.body,
          msg.sender,
          keywords,
          vipSenders
        );

        // Store in database
        const emailData: InsertEmail = {
          userId,
          gmailThreadId: msg.threadId,
          gmailMessageId: msg.messageId,
          sender: msg.sender,
          senderName: msg.senderName,
          subject: msg.subject,
          body: msg.body,
          importance: analysis.importance,
          summary: analysis.summary,
          keyActions: JSON.stringify(analysis.keyActions),
          receivedAt: msg.receivedAt,
          dismissed: 0,
        };

        const stored = await storeEmailBriefing(emailData);
        if (stored) {
          console.log(`[EmailProcessor] Stored email: ${msg.subject}`);
          processedCount++;
        }
      } catch (error) {
        console.error(`[EmailProcessor] Error processing email ${msg.messageId}:`, error);
        // Continue processing other emails
      }
    }

    console.log(`[EmailProcessor] Successfully processed ${processedCount} emails`);
    return processedCount;
  } catch (error) {
    console.error("[EmailProcessor] Error in processUserEmails:", error);
    return 0;
  }
}
