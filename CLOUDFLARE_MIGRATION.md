# Gmail Briefer - Cloudflare Migration Guide

This guide explains how to deploy Gmail Briefer to Cloudflare Pages with a free hosting tier.

## What Changed

### Authentication
- **Before**: Manus OAuth
- **After**: Local JWT-based authentication (username/password)
- Users register with email/password and get a JWT token stored in a session cookie

### AI & Importance Scoring
- **Before**: Manus LLM API calls (costs credits)
- **After**: Rule-based importance scoring (free, offline)
- Scores emails based on VIP senders, keywords, urgency indicators, and custom rules

### File Storage
- **Before**: Manus S3 storage
- **After**: Cloudflare R2 (free tier: 10GB storage, 1M API requests/month)
- Alternative: Local file storage (if R2 not available)

### Database
- **Before**: Manus managed MySQL
- **After**: External MySQL/PostgreSQL database (free options: PlanetScale, Supabase, Railway)
- Or: Cloudflare D1 (SQLite, limited but free)

## Prerequisites

1. **Cloudflare Account** - Free tier available at https://dash.cloudflare.com
2. **GitHub Account** - For repository and auto-deployment
3. **Database** - MySQL/PostgreSQL instance (free options below)
4. **Node.js 20+** - For local development

## Free Database Options

### Option 1: PlanetScale (Recommended)
- Free tier: 3 databases, 5GB storage
- MySQL compatible
- Setup: https://planetscale.com

```bash
# Create database and get connection string
# Format: mysql://user:password@host/database
```

### Option 2: Supabase
- Free tier: 500MB storage
- PostgreSQL compatible
- Setup: https://supabase.com

### Option 3: Railway
- Free tier: $5/month credit
- MySQL or PostgreSQL
- Setup: https://railway.app

## Setup Instructions

### 1. Create GitHub Repository

```bash
# Clone the Cloudflare version
git clone <your-repo-url> gmail-briefer-cloudflare
cd gmail-briefer-cloudflare

# Initialize git if needed
git init
git add .
git commit -m "Initial commit: Gmail Briefer for Cloudflare"
git push origin main
```

### 2. Set Up Database

**For PlanetScale:**
```bash
# Create account and database
# Get connection string from dashboard
# Format: mysql://user:password@host/database?sslaccept=strict
```

**For Supabase:**
```bash
# Create project
# Get connection string from project settings
# Format: postgresql://user:password@host/database
```

### 3. Configure Cloudflare

1. Go to https://dash.cloudflare.com
2. Create a new Pages project
3. Connect your GitHub repository
4. Set build command: `pnpm run build`
5. Set build output directory: `dist`

### 4. Set Environment Variables

In Cloudflare Pages project settings, add:

```
DATABASE_URL=mysql://user:password@host/database
JWT_SECRET=your-random-secret-key-min-32-chars
CLOUDFLARE_ACCOUNT_ID=your-account-id
CLOUDFLARE_ACCESS_KEY_ID=your-r2-key
CLOUDFLARE_SECRET_ACCESS_KEY=your-r2-secret
CLOUDFLARE_BUCKET_NAME=gmail-briefer
GOOGLE_CLIENT_ID=your-google-oauth-client-id
GOOGLE_CLIENT_SECRET=your-google-oauth-secret
GOOGLE_REFRESH_TOKEN=your-google-refresh-token
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

### 5. Set Up Cloudflare R2 (Optional but Recommended)

1. Go to R2 in Cloudflare dashboard
2. Create a bucket named `gmail-briefer`
3. Create API token with permissions: `Object Read`, `Object Write`
4. Add credentials to environment variables above

### 6. Set Up Gmail API

1. Go to https://console.cloud.google.com
2. Create a new project
3. Enable Gmail API
4. Create OAuth 2.0 credentials (Desktop application)
5. Download credentials JSON
6. Get refresh token using: https://github.com/googleapis/google-api-python-client/blob/main/docs/oauth-2.0.md
7. Add to environment variables

### 7. Deploy

Push to main branch:
```bash
git push origin main
```

Cloudflare Pages will automatically build and deploy!

## Local Development

```bash
# Install dependencies
pnpm install

# Create .env.local with your database and API credentials
cp .env.example .env.local

# Run dev server
pnpm run dev

# Visit http://localhost:3000
```

## Features

✅ Email dashboard with filtering and sorting
✅ Compose and send emails (via SMTP)
✅ Fetch emails from Gmail
✅ Archive, restore, mark as read
✅ Dark/light theme
✅ Rule-based importance scoring (no AI cost)
✅ Bulk actions and export
✅ Fully free hosting on Cloudflare

## Cost Breakdown

| Service | Cost | Notes |
|---------|------|-------|
| Cloudflare Pages | Free | Unlimited deployments, 500 builds/month |
| Cloudflare R2 | Free | 10GB storage, 1M API requests/month |
| PlanetScale | Free | 3 databases, 5GB storage |
| Gmail API | Free | 15M requests/month |
| SMTP (Gmail) | Free | Via app password |
| **Total** | **$0/month** | ✅ Completely free! |

## Troubleshooting

### Database Connection Error
- Verify DATABASE_URL is correct
- Check database is running and accessible
- Ensure IP whitelist allows Cloudflare IPs

### R2 Upload Fails
- Verify credentials are correct
- Check bucket name matches
- Ensure bucket is public (or use signed URLs)

### Gmail Fetch Not Working
- Verify Google credentials are valid
- Check refresh token hasn't expired
- Ensure Gmail API is enabled in Google Cloud

### Build Fails
- Check Node.js version (20+)
- Run `pnpm install` locally first
- Check for TypeScript errors: `pnpm run check`

## Next Steps

1. **Custom Domain** - Add your domain in Cloudflare dashboard
2. **Scheduled Jobs** - Set up Cloudflare Cron Triggers for periodic email fetching
3. **Monitoring** - Enable Cloudflare Analytics for usage insights
4. **Backups** - Set up database backups (PlanetScale has automatic backups)

## Support

For issues:
1. Check Cloudflare Pages build logs
2. Review browser console for frontend errors
3. Check database connection
4. Verify all environment variables are set

Happy emailing! 📧
