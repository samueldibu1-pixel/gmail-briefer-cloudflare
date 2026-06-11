import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { emails } from "../../drizzle/schema";
import { inArray } from "drizzle-orm";

// Note: Boolean fields (dismissed, archived, read) are stored as 0/1 in MySQL
// Drizzle automatically converts them to numbers in the schema

export const bulkActionsRouter = router({
  // Bulk dismiss emails
  dismissMultiple: protectedProcedure
    .input(z.object({ emailIds: z.array(z.number()) }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .update(emails)
        .set({ dismissed: 1, updatedAt: new Date() })
        .where(
          inArray(emails.id, input.emailIds)
        );

      return { success: true, count: input.emailIds.length };
    }),

  archiveMultiple: protectedProcedure
    .input(z.object({ emailIds: z.array(z.number()) }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .update(emails)
        .set({ archived: 1, updatedAt: new Date() })
        .where(
          inArray(emails.id, input.emailIds)
        );

      return { success: true, count: input.emailIds.length };
    }),

  markReadMultiple: protectedProcedure
    .input(z.object({ emailIds: z.array(z.number()) }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .update(emails)
        .set({ read: 1, updatedAt: new Date() })
        .where(
          inArray(emails.id, input.emailIds)
        );

      return { success: true, count: input.emailIds.length };
    }),
});
