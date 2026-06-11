/**
 * Gmail service - fetches recent emails for analysis.
 * 
 * NOTE: This is a simplified mock implementation for demonstration.
 * In production, you would integrate with:
 * - Gmail API via a backend service
 * - Or use the Gmail MCP through a secure backend proxy
 * - Or connect via OAuth to fetch emails server-side
 */

export interface GmailMessage {
  threadId: string;
  messageId: string;
  sender: string;
  senderName: string;
  subject: string;
  body: string;
  receivedAt: Date;
}

/**
 * Fetch recent emails from Gmail.
 * 
 * This is a placeholder that returns empty results.
 * To enable real Gmail integration:
 * 1. Set up OAuth2 with Gmail API
 * 2. Store user Gmail credentials securely
 * 3. Fetch emails via the Gmail API
 * 4. Parse and return message data
 */
export async function fetchRecentEmails(
  query: string = "newer_than:1d",
  maxResults: number = 20
): Promise<GmailMessage[]> {
  try {
    console.log("[Gmail] Fetching recent emails with query:", query);
    
    // TODO: Implement real Gmail API integration here
    // For now, return empty array to prevent errors
    // The system will work, but won't fetch real emails until this is implemented
    
    return [];
  } catch (error) {
    console.error("[Gmail] Error fetching emails:", error);
    return [];
  }
}

/**
 * Mark an email as read in Gmail.
 */
export async function markEmailAsRead(messageId: string): Promise<boolean> {
  try {
    console.log("[Gmail] Marking email as read:", messageId);
    
    // TODO: Implement Gmail API call to mark as read
    // For now, just log and return success
    
    return true;
  } catch (error) {
    console.error("[Gmail] Error marking email as read:", error);
    return false;
  }
}
