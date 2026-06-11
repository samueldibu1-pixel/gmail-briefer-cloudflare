/**
 * Cloudflare-compatible server entry point
 * Uses local authentication instead of Manus OAuth
 */

import express from "express";
import { createServer } from "http";
import net from "net";
import cookieParser from "cookie-parser";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerLocalAuthRoutes } from "./local-auth-routes";
import { appRouter } from "../routers";
import { createContext } from "./context-local";
import { serveStatic, setupVite } from "./vite";
import { handleScheduledFetchEmails } from "../handlers/scheduledFetchEmails";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);

  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Cookie parser for session management
  app.use(cookieParser(process.env.JWT_SECRET || "dev-secret-key"));

  // Local authentication routes (replaces Manus OAuth)
  registerLocalAuthRoutes(app);

  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  // Scheduled job handlers
  app.post("/api/scheduled/fetchEmails", handleScheduledFetchEmails);

  // Serve static files and setup Vite in development
  serveStatic(app);
  await setupVite(app, server);

  const port = await findAvailablePort(parseInt(process.env.PORT || "3000"));
  server.listen(port, "0.0.0.0", () => {
    console.log(`[Server] running on http://localhost:${port}/`);
  });
}

startServer().catch((error) => {
  console.error("[Server] Failed to start", error);
  process.exit(1);
});
