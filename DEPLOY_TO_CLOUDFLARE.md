# Deploy Gmail Briefer to Cloudflare Pages

Complete guide to deploy your Gmail Briefer to Cloudflare with a public URL.

## Prerequisites

✅ Gmail API credentials (from GMAIL_SETUP_FOR_USER.md)
✅ GitHub account
✅ Cloudflare account (free)
✅ Database (PlanetScale, Supabase, or Railway)

## Step 1: Create GitHub Repository

### Option A: Using GitHub Web UI

1. Go to https://github.com/new
2. Repository name: `gmail-briefer`
3. Description: `Free email dashboard on Cloudflare`
4. Visibility: **Public** (required for free Cloudflare Pages)
5. Click "Create repository"

### Option B: Using Command Line

```bash
cd /home/ubuntu/gmail-briefer-cloudflare

# Initialize git
git init
git add .
git commit -m "Initial commit: Gmail Briefer for Cloudflare"

# Add remote (replace with your username)
git remote add origin https://github.com/YOUR_USERNAME/gmail-briefer.git
git branch -M main
git push -u origin main
```

## Step 2: Set Up Database

### Option A: PlanetScale (Recommended)

1. Go to https://planetscale.com
2. Sign up (free account)
3. Create new database: `gmail-briefer`
4. Go to "Connect" tab
5. Select "Node.js"
6. Copy connection string
7. Format: `mysql://user:password@host/database?sslaccept=strict`

### Option B: Supabase

1. Go to https://supabase.com
2. Create new project
3. Go to "Database" settings
4. Copy PostgreSQL connection string
5. Format: `postgresql://user:password@host/database`

### Option C: Railway

1. Go to https://railway.app
2. Create new project
3. Add MySQL or PostgreSQL
4. Copy connection string

## Step 3: Set Up Cloudflare R2 (Optional)

1. Go to https://dash.cloudflare.com
2. Click "R2" in sidebar
3. Click "Create bucket"
4. Name: `gmail-briefer`
5. Click "Create bucket"
6. Go to "Settings" > "API tokens"
7. Click "Create API token"
8. Name: `gmail-briefer`
9. Permissions: `Object Read`, `Object Write`
10. Click "Create API Token"
11. Copy credentials

## Step 4: Connect to Cloudflare Pages

1. Go to https://dash.cloudflare.com
2. Click "Pages" in sidebar
3. Click "Create a project"
4. Choose "Connect to Git"
5. Select GitHub and authorize
6. Select `gmail-briefer` repository
7. Click "Begin setup"

### Configure Build Settings

- **Framework preset**: None
- **Build command**: `pnpm run build`
- **Build output directory**: `dist`
- **Root directory**: (leave blank)

### Add Environment Variables

Click "Environment variables" and add:

**Production:**
```
DATABASE_URL=mysql://user:password@host/database
JWT_SECRET=your-random-secret-32-chars-min
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REFRESH_TOKEN=your-refresh-token
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=Samueldibu1@gmail.com
SMTP_PASSWORD=your-app-password
CLOUDFLARE_ACCOUNT_ID=your-account-id
CLOUDFLARE_ACCESS_KEY_ID=your-r2-key
CLOUDFLARE_SECRET_ACCESS_KEY=your-r2-secret
CLOUDFLARE_BUCKET_NAME=gmail-briefer
```

**Preview:**
(Same as Production)

## Step 5: Deploy

Click "Save and Deploy"

Cloudflare will:
1. Build your project
2. Run tests
3. Deploy to production
4. Give you a public URL

Wait 2-5 minutes for deployment to complete.

## Step 6: Access Your App

Once deployed, you'll get a URL like:
```
https://gmail-briefer-abc123.pages.dev
```

Visit this URL in your browser!

## Step 7: Register & Test

1. Click "Sign Up"
2. Enter email: `Samueldibu1@gmail.com`
3. Enter password
4. Click "Register"
5. Go to Settings
6. Enter Gmail API credentials
7. Click "Fetch Gmail"
8. Your emails appear! 📧

## Step 8: Custom Domain (Optional)

1. In Cloudflare Pages project settings
2. Click "Custom domains"
3. Add your domain (e.g., `gmail-briefer.com`)
4. Follow DNS setup instructions

## Automatic Deployments

Every time you push to GitHub:

```bash
git add .
git commit -m "Your changes"
git push origin main
```

Cloudflare automatically builds and deploys! 🚀

## Monitoring

### View Deployment Status

1. Go to Cloudflare Pages project
2. Click "Deployments"
3. See build status and logs

### View Build Logs

1. Click on a deployment
2. Click "View build log"
3. See build output

### View Errors

Check browser console (F12) for frontend errors.

## Troubleshooting

### Build Fails

Check the build log in Cloudflare dashboard:
- Missing environment variables
- Node.js version issue
- TypeScript errors

Fix: `pnpm run check` locally to verify

### Database Connection Error

- Verify DATABASE_URL is correct
- Check database is running
- Ensure IP whitelist allows Cloudflare IPs

For PlanetScale:
1. Go to database settings
2. Click "Networking"
3. Ensure "Allow any IP" is enabled

### Gmail Sync Not Working

- Verify GOOGLE_REFRESH_TOKEN is correct
- Check Gmail API is enabled
- Verify Samueldibu1@gmail.com has emails

### App Crashes

1. Check Cloudflare Pages logs
2. Check browser console (F12)
3. Verify all environment variables are set

## Performance Tips

1. **Enable Caching**
   - Cloudflare automatically caches static assets
   - Database queries are indexed

2. **Monitor Usage**
   - Cloudflare Pages: Unlimited
   - R2: 10GB/month free
   - Gmail API: 15M requests/month free

3. **Optimize Database**
   - Use PlanetScale for best performance
   - Automatic backups included

## Security

✅ HTTPS enforced by Cloudflare
✅ JWT tokens with 7-day expiry
✅ Password hashing
✅ Secure cookies
✅ Environment variables encrypted

## Cost

| Service | Free Tier | Cost |
|---------|-----------|------|
| Cloudflare Pages | Unlimited | $0 |
| Cloudflare R2 | 10GB/month | $0 |
| PlanetScale | 5GB | $0 |
| Gmail API | 15M/month | $0 |
| **Total** | | **$0/month** |

## Next Steps

1. ✅ Push to GitHub
2. ✅ Connect to Cloudflare Pages
3. ✅ Set environment variables
4. ✅ Deploy!
5. ✅ Access public URL
6. ✅ Register and test
7. ✅ Share with others!

## Support

- 📖 [Gmail Setup](./GMAIL_SETUP_FOR_USER.md)
- 📖 [Cloudflare Migration](./CLOUDFLARE_MIGRATION.md)
- 📖 [GitHub Setup](./GITHUB_SETUP.md)
- 🐛 [Report Issues](https://github.com/YOUR_USERNAME/gmail-briefer/issues)

---

**Your Gmail Briefer is now live on Cloudflare! 🎉**

Share your public URL with anyone to let them see your email dashboard!
