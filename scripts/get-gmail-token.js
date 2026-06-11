#!/usr/bin/env node

/**
 * Get Gmail API refresh token
 * Run: node scripts/get-gmail-token.js
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { google } from "googleapis";
import open from "open";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CREDENTIALS_PATH = path.join(__dirname, "../credentials.json");
const TOKEN_PATH = path.join(__dirname, "../token.json");

async function getRefreshToken() {
  // Check if credentials.json exists
  if (!fs.existsSync(CREDENTIALS_PATH)) {
    console.error("❌ credentials.json not found!");
    console.error("Please download it from Google Cloud Console:");
    console.error("1. Go to https://console.cloud.google.com");
    console.error("2. Create OAuth 2.0 Desktop credentials");
    console.error("3. Download JSON and save as credentials.json");
    process.exit(1);
  }

  const credentials = JSON.parse(fs.readFileSync(CREDENTIALS_PATH));
  const { client_id, client_secret, redirect_uris } = credentials.installed;

  const oauth2Client = new google.auth.OAuth2(client_id, client_secret, redirect_uris[0]);

  // Generate auth URL
  const authUrl = oauth2Client.generateAuthUrl({
    access_type: "offline",
    scope: ["https://www.googleapis.com/auth/gmail.readonly"],
  });

  console.log("🔐 Opening browser for Gmail authorization...");
  console.log("Please grant permission to access your Gmail inbox.");

  // Open browser
  await open(authUrl);

  // Prompt user for auth code
  const readline = await import("readline");
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  rl.question("\n📋 Enter the authorization code from the browser: ", async (code) => {
    try {
      const { tokens } = await oauth2Client.getToken(code);

      console.log("\n✅ Success! Here's your refresh token:");
      console.log("━".repeat(60));
      console.log(`GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`);
      console.log("━".repeat(60));

      console.log("\n📝 Add this to your .env.local file:");
      console.log(`GOOGLE_CLIENT_ID=${client_id}`);
      console.log(`GOOGLE_CLIENT_SECRET=${client_secret}`);
      console.log(`GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`);

      // Save token for reference
      fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2));
      console.log("\n✨ Token saved to token.json");

      rl.close();
      process.exit(0);
    } catch (error) {
      console.error("❌ Error getting token:", error.message);
      rl.close();
      process.exit(1);
    }
  });
}

getRefreshToken().catch(console.error);
