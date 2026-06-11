import { COOKIE_NAME } from "@shared/const";
import { saveEmailCredentials, getEmailCredentials } from "./db";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { dismissEmail, getEmailById, getUserBriefings, getUserSettings, updateUserSettings, archiveEmail, markEmailAsRead, getArchivedEmails, restoreArchivedEmail, getUserEmailStats, insertEmail } from "./db";
import { InsertEmail } from "../drizzle/schema";
import { TRPCError } from "@trpc/server";
import { bulkActionsRouter } from "./routers/bulkActions";
import { sendEmail } from "./services/emailSender";
import { fetchGmailEmails } from "./services/gmailFetch";


export const appRouter = router({
  system: systemRouter,
  bulk: bulkActionsRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  briefings: router({
    add: protectedProcedure
      .input(
        z.object({
          sender: z.string().email("Invalid sender email"),
          senderName: z.string().optional(),
          subject: z.string().min(1, "Subject required"),
          body: z.string().min(1, "Body required"),
          importance: z.enum(["urgent", "important", "normal"]).default("normal"),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const emailData: InsertEmail = {
          userId: ctx.user.id,
          sender: input.sender,
          senderName: input.senderName,
          subject: input.subject,
          body: input.body,
          gmailThreadId: `manual-${Date.now()}`,
          gmailMessageId: `manual-msg-${Date.now()}`,
          importance: input.importance,
          summary: input.body.substring(0, 150),
          keyActions: JSON.stringify([]),
          receivedAt: new Date(),
          dismissed: 0,
          archived: 0,
          read: 0,
        };

        const result = await insertEmail(emailData);
        if (!result) throw new Error("Failed to add email");
        return { success: true, id: result };
      }),
    list: protectedProcedure
      .query(async ({ ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
        const briefings = await getUserBriefings(ctx.user.id);
        return briefings || [];
      }),
    stats: protectedProcedure
      .query(async ({ ctx }) => {
        if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
        const stats = await getUserEmailStats(ctx.user.id);
        return stats || {
          id: 0,
          userId: ctx.user.id,
          totalEmails: 0,
          urgentCount: 0,
          importantCount: 0,
          normalCount: 0,
          archivedCount: 0,
          unreadCount: 0,
          lastUpdated: new Date(),
        };
      }),
    listWithFilters: protectedProcedure
      .input(
        z.object({
          importance: z.enum(["urgent", "important", "normal"]).optional(),
          sender: z.string().optional(),
          keyword: z.string().optional(),
          limit: z.number().min(1).max(100).default(50),
          offset: z.number().min(0).default(0),
        })
      )
      .query(async ({ ctx, input }) => {
        if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });

        let briefings = await getUserBriefings(ctx.user.id, input.limit, input.offset);

        // Exclude archived emails
        briefings = briefings.filter(b => !b.archived);

        // Apply filters
        if (input.importance) {
          briefings = briefings.filter(b => b.importance === input.importance);
        }
        if (input.sender) {
          briefings = briefings.filter(b =>
            b.sender.toLowerCase().includes(input.sender!.toLowerCase())
          );
        }
        if (input.keyword) {
          briefings = briefings.filter(b =>
            (b.subject?.toLowerCase().includes(input.keyword!.toLowerCase()) ?? false) ||
            (b.summary?.toLowerCase().includes(input.keyword!.toLowerCase()) ?? false)
          );
        }

        return briefings.map(b => ({
          id: b.id,
          sender: b.sender,
          senderName: b.senderName,
          subject: b.subject,
          summary: b.summary,
          importance: b.importance,
          receivedAt: b.receivedAt,
        }));
      }),

    detail: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });

        const email = await getEmailById(input.id, ctx.user.id);
        if (!email) throw new TRPCError({ code: "NOT_FOUND" });

        let keyActions: string[] = [];
        try {
          keyActions = email.keyActions ? JSON.parse(email.keyActions) : [];
        } catch (e) {
          console.error("Failed to parse keyActions:", e);
        }

        return {
          id: email.id,
          sender: email.sender,
          senderName: email.senderName,
          subject: email.subject,
          body: email.body,
          summary: email.summary,
          keyActions,
          importance: email.importance,
          receivedAt: email.receivedAt,
        };
      }),

        dismiss: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
        const success = await dismissEmail(input.id, ctx.user.id);
        if (!success) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        return { success: true };
      }),
    archive: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
        const success = await archiveEmail(input.id, ctx.user.id);
        if (!success) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        return { success: true };
      }),
    markRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
        const success = await markEmailAsRead(input.id, ctx.user.id);
        if (!success) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        return { success: true };
      }),
    archived: protectedProcedure
      .input(
        z.object({
          limit: z.number().min(1).max(100).default(50),
          offset: z.number().min(0).default(0),
        })
      )
      .query(async ({ ctx, input }) => {
        if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
        return await getArchivedEmails(ctx.user.id, input.limit, input.offset);
      }),
    restore: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
        const success = await restoreArchivedEmail(input.id, ctx.user.id);
        if (!success) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        return { success: true };
      }),
    send: protectedProcedure
      .input(
        z.object({
          to: z.string().email("Invalid recipient email"),
          subject: z.string().min(1, "Subject required"),
          body: z.string().min(1, "Body required"),
        })
      )
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
        
        // Get user's saved credentials
        const credentials = await getEmailCredentials(ctx.user.id);
        if (!credentials || !credentials.smtpHost || !credentials.smtpUser || !credentials.smtpPassword) {
          throw new TRPCError({
            code: "PRECONDITION_FAILED",
            message: "Email credentials not configured. Please set up SMTP settings in the credentials page.",
          });
        }
        
        const result = await sendEmail({
          to: input.to,
          subject: input.subject,
          body: input.body,
          smtpConfig: {
            host: credentials.smtpHost,
            port: credentials.smtpPort || 587,
            user: credentials.smtpUser,
            password: credentials.smtpPassword,
          },
        });
        if (!result.success) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: result.error || "Failed to send email",
          });
        }
        return { success: true, messageId: result.messageId };
      }),
    fetchGmail: protectedProcedure
      .input(
        z.object({
          maxResults: z.number().min(1).max(50).default(10),
          query: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
        const emails = await fetchGmailEmails({
          maxResults: input.maxResults,
          query: input.query,
        });

        const stored = [];
        for (const email of emails) {
          try {
            const emailData: InsertEmail = {
              userId: ctx.user.id,
              sender: email.sender,
              senderName: email.senderName,
              subject: email.subject,
              body: email.body,
              gmailThreadId: email.threadId,
              gmailMessageId: email.id,
              importance: "normal",
              summary: email.body.substring(0, 150),
              keyActions: JSON.stringify([]),
              receivedAt: email.receivedAt,
              dismissed: 0,
              archived: 0,
              read: 0,
            };
            await insertEmail(emailData);
            stored.push(email.id);
          } catch (error) {
            console.error("Failed to store email:", error);
          }
        }

        return {
          success: true,
          fetched: emails.length,
          stored: stored.length,
          emails: emails.map(e => ({
            id: e.id,
            sender: e.sender,
            senderName: e.senderName,
            subject: e.subject,
            receivedAt: e.receivedAt,
          })),
        };
      }),
  }),

  settings: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });

      const settings = await getUserSettings(ctx.user.id);
      if (!settings) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      let keywords: string[] = [];
      let vipSenders: string[] = [];
      try {
        keywords = settings.keywords ? JSON.parse(settings.keywords) : [];
        vipSenders = settings.vipSenders ? JSON.parse(settings.vipSenders) : [];
      } catch (e) {
        console.error("Failed to parse settings:", e);
      }

      return {
        checkFrequency: settings.checkFrequency,
        keywords,
        vipSenders,
      };
    }),

    update: protectedProcedure
      .input(
        z.object({
          checkFrequency: z.string().optional(),
          keywords: z.array(z.string()).optional(),
          vipSenders: z.array(z.string()).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });

        const patch: any = {};
        if (input.checkFrequency !== undefined) {
          patch.checkFrequency = input.checkFrequency;
        }
        if (input.keywords !== undefined) {
          patch.keywords = JSON.stringify(input.keywords);
        }
        if (input.vipSenders !== undefined) {
          patch.vipSenders = JSON.stringify(input.vipSenders);
        }

        const success = await updateUserSettings(ctx.user.id, patch);
        if (!success) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

        return { success: true };
      }),
  }),
  
  // Credentials management
  credentials: router({
    save: protectedProcedure
      .input(z.object({
        smtpHost: z.string().optional(),
        smtpPort: z.number().optional(),
        smtpUser: z.string().optional(),
        smtpPassword: z.string().optional(),
        googleClientId: z.string().optional(),
        googleClientSecret: z.string().optional(),
        googleRefreshToken: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await saveEmailCredentials(ctx.user.id, input);
        return { success: true };
      }),
    
    get: protectedProcedure
      .query(async ({ ctx }) => {
        return await getEmailCredentials(ctx.user.id);
      }),
  }),
});



export type AppRouter = typeof appRouter;
