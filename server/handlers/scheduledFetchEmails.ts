import { Request, Response } from "express";
import { sdk } from "../_core/sdk";
import { processUserEmails } from "../services/emailProcessor";
import { getUserByOpenId } from "../db";

/**
 * Handler for the scheduled email fetch job.
 * Called by the Heartbeat cron system.
 */
export async function handleScheduledFetchEmails(req: Request, res: Response) {
  try {
    // Authenticate the cron request
    const user = await sdk.authenticateRequest(req);
    if (!user.isCron || !user.taskUid) {
      return res.status(403).json({ error: "cron-only" });
    }

    // For project-level crons, we need to determine which user to process
    // For now, we'll process the owner
    const owner = await getUserByOpenId(process.env.OWNER_OPEN_ID || "");
    if (!owner) {
      return res.json({ ok: true, skipped: "no-owner" });
    }

    // Process emails for the user
    const processedCount = await processUserEmails(owner.id);

    res.json({
      ok: true,
      processedCount,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[ScheduledFetchEmails] Error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Unknown error",
      stack: error instanceof Error ? error.stack : undefined,
      context: {
        url: req.url,
        taskUid: req.body?.taskUid,
      },
      timestamp: new Date().toISOString(),
    });
  }
}
