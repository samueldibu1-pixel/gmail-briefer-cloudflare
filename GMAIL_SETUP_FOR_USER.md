# Gmail Setup for Samueldibu1@gmail.com

This guide will set up Gmail API access for your email account.

## Quick Setup (5 minutes)

### Step 1: Go to Google Cloud Console

1. Open: https://console.cloud.google.com
2. Click "Select a Project" at top
3. Click "NEW PROJECT"
4. Name: `Gmail Briefer`
5. Click "CREATE"

### Step 2: Enable Gmail API

1. Search for "Gmail API" in the search bar
2. Click "Gmail API"
3. Click "ENABLE"

### Step 3: Create OAuth Credentials

1. Click "Credentials" in left sidebar
2. Click "CREATE CREDENTIALS"
3. Choose "OAuth client ID"
4. If prompted for "Configure OAuth consent screen":
   - Choose "External"
   - App name: `Gmail Briefer`
   - User support email: `Samueldibu1@gmail.com`
   - Click "SAVE AND CONTINUE"
   - Skip optional scopes, click "SAVE AND CONTINUE"
   - Add test user: `Samueldibu1@gmail.com`
   - Click "SAVE AND CONTINUE"

5. Back to credentials, click "CREATE CREDENTIALS"
6. Choose "OAuth client ID"
7. Application type: "Desktop application"
8. Click "CREATE"
9. Click "DOWNLOAD JSON"

### Step 4: Save Credentials

1. Save the downloaded JSON file as `credentials.json` in the project root
2. Place it here: `/home/ubuntu/gmail-briefer-cloudflare/credentials.json`

### Step 5: Get Refresh Token

Run this command:
```bash
cd /home/ubuntu/gmail-briefer-cloudflare
node scripts/get-gmail-token.js
```

1. A browser will open asking for permission
2. Click "Allow"
3. Copy the refresh token from the terminal

### Step 6: Add to Environment

Create `.env.local` in the project root:

```env
DATABASE_URL=mysql://user:password@localhost/gmail_briefer
JWT_SECRET=your-secret-key-min-32-chars
GOOGLE_CLIENT_ID=your-client-id-from-json
GOOGLE_CLIENT_SECRET=your-client-secret-from-json
GOOGLE_REFRESH_TOKEN=the-refresh-token-you-copied
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=Samueldibu1@gmail.com
SMTP_PASSWORD=your-app-password
```

### Step 7: Get App Password for SMTP

1. Go to: https://myaccount.google.com/apppasswords
2. Select "Mail" and "Windows Computer"
3. Copy the password
4. Add to `.env.local` as `SMTP_PASSWORD`

## Testing

```bash
# Install dependencies
pnpm install

# Start dev server
pnpm run dev

# Visit http://localhost:3000
```

## Register & Test

1. Go to http://localhost:3000
2. Register with:
   - Email: `Samueldibu1@gmail.com`
   - Password: (any password)
3. Go to Settings
4. Enter your Gmail credentials
5. Click "Fetch Gmail"
6. Your emails will appear! 📧

## Troubleshooting

**"Gmail API not enabled"**
- Go to Google Cloud Console
- Search "Gmail API"
- Click "ENABLE"

**"Invalid credentials"**
- Verify credentials.json is correct
- Check GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET match

**"No emails showing"**
- Verify refresh token is valid
- Check Samueldibu1@gmail.com has emails in inbox
- Check browser console for errors

## Next: Deploy to Cloudflare

Once local testing works:
1. Push to GitHub
2. Connect to Cloudflare Pages
3. Add same environment variables
4. Deploy!

See `CLOUDFLARE_MIGRATION.md` for full deployment guide.

---

**Questions?** Check `GMAIL_API_SETUP.md` for more detailed instructions.
