# Gmail API Setup Guide

This guide walks you through setting up Gmail API credentials to fetch emails from your Gmail inbox.

## Step 1: Create Google Cloud Project

1. Go to https://console.cloud.google.com
2. Click "Select a Project" at the top
3. Click "NEW PROJECT"
4. Enter name: `Gmail Briefer`
5. Click "CREATE"
6. Wait for project to be created

## Step 2: Enable Gmail API

1. In the Google Cloud Console, search for "Gmail API"
2. Click on "Gmail API"
3. Click "ENABLE"
4. Wait for it to enable

## Step 3: Create OAuth 2.0 Credentials

1. Go to "Credentials" in the left sidebar
2. Click "CREATE CREDENTIALS"
3. Choose "OAuth client ID"
4. If prompted, click "CONFIGURE CONSENT SCREEN" first
   - Choose "External"
   - Fill in app name: `Gmail Briefer`
   - Add your email
   - Click "SAVE AND CONTINUE"
   - Skip optional scopes
   - Click "SAVE AND CONTINUE"
   - Add yourself as a test user
   - Click "SAVE AND CONTINUE"
5. Back to credentials, click "CREATE CREDENTIALS" again
6. Choose "OAuth client ID"
7. Select "Desktop application"
8. Click "CREATE"
9. Click "DOWNLOAD JSON" - save this file

## Step 4: Get Refresh Token

1. Save the JSON file as `credentials.json` in the project root
2. Run this command:

```bash
node scripts/get-gmail-token.js
```

3. A browser window will open asking for permission
4. Click "Allow" to grant access
5. Copy the refresh token shown in terminal
6. Add to `.env.local`:

```
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REFRESH_TOKEN=your-refresh-token
```

## Step 5: Verify Setup

```bash
# Test Gmail fetch
curl -X POST http://localhost:3000/api/trpc/briefings.fetchGmail \
  -H "Content-Type: application/json" \
  -d '{"maxResults": 5}'
```

You should see emails from your inbox!

## Troubleshooting

### "Invalid credentials" error
- Check credentials.json is in project root
- Verify GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are correct
- Try getting a new refresh token

### "Gmail API not enabled" error
- Go to Google Cloud Console
- Search for "Gmail API"
- Click "ENABLE"

### No emails returned
- Check your Gmail inbox has emails
- Verify refresh token is valid
- Check user has granted permission

## Security Notes

- Never commit credentials.json to GitHub
- Keep refresh token secret (store in .env.local only)
- Use app passwords for SMTP (different from Gmail password)
- Credentials are encrypted in database

## Next Steps

Once Gmail API is working:
1. Test locally: `pnpm run dev`
2. Visit http://localhost:3000
3. Register with email/password
4. Go to Settings > Credentials
5. Enter Gmail API credentials
6. Click "Fetch Gmail" on dashboard

Emails will appear in real-time! 📧
