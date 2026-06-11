/**
 * Gmail API integration service
 * Fetches emails from Gmail using the Gmail API
 */

import { google } from 'googleapis';

/**
 * Get Gmail client with OAuth2 credentials
 * This requires GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REFRESH_TOKEN
 */
function getGmailClient(): { gmail: ReturnType<typeof google.gmail>; auth: any } | null {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    console.warn('[GmailFetch] Google credentials not configured. Gmail fetching disabled.');
    return null;
  }

  const auth = new (require('google-auth-library').OAuth2Client)(clientId, clientSecret);
  auth.setCredentials({ refresh_token: refreshToken });

  const gmail = google.gmail({ version: 'v1', auth: auth as any });
  return { gmail, auth };
}

/**
 * Fetch recent emails from Gmail
 */
export async function fetchGmailEmails(options: {
  maxResults?: number;
  query?: string;
}): Promise<
  Array<{
    id: string;
    threadId: string;
    sender: string;
    senderName?: string;
    subject: string;
    body: string;
    receivedAt: Date;
  }>
> {
  try {
    const client = getGmailClient();
    if (!client) {
      console.warn('[GmailFetch] Gmail client not available');
      return [];
    }

    const { gmail } = client;

    // Get list of messages
    const listResponse = await gmail.users.messages.list({
      userId: 'me',
      maxResults: options.maxResults || 10,
      q: options.query || 'is:unread',
    });

    const messages = listResponse.data.messages || [];
    const emails: Array<{
      id: string;
      threadId: string;
      sender: string;
      senderName?: string;
      subject: string;
      body: string;
      receivedAt: Date;
    }> = [];

    // Fetch full message details
    for (const message of messages) {
      if (!message.id) continue;

      try {
        const fullMessage = await gmail.users.messages.get({
          userId: 'me',
          id: message.id,
          format: 'full',
        });

        const headers = fullMessage.data.payload?.headers || [];
        const subject = headers.find((h: any) => h.name === 'Subject')?.value || '(no subject)';
        const from = headers.find((h: any) => h.name === 'From')?.value || 'unknown@example.com';
        const dateStr = headers.find((h: any) => h.name === 'Date')?.value || new Date().toISOString();

        // Parse sender email and name
        const emailMatch = from.match(/<(.+?)>/);
        const senderEmail = emailMatch ? emailMatch[1] : from;
        const senderName = from.replace(/<.+?>/, '').trim() || undefined;

        // Extract body
        let body = '';
        if (fullMessage.data.payload?.parts) {
          // Multipart message
          const textPart = fullMessage.data.payload.parts.find((p: any) => p.mimeType === 'text/plain');
          if (textPart?.body?.data) {
            body = Buffer.from(textPart.body.data, 'base64').toString('utf-8');
          }
        } else if (fullMessage.data.payload?.body?.data) {
          // Simple message
          body = Buffer.from(fullMessage.data.payload.body.data, 'base64').toString('utf-8');
        }

        emails.push({
          id: message.id,
          threadId: message.threadId || message.id,
          sender: senderEmail,
          senderName,
          subject,
          body: body.substring(0, 1000), // Limit body size
          receivedAt: new Date(dateStr),
        });
      } catch (error) {
        console.error(`[GmailFetch] Error fetching message ${message.id}:`, error);
      }
    }

    return emails;
  } catch (error) {
    console.error('[GmailFetch] Error fetching emails:', error);
    return [];
  }
}
