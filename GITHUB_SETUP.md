# GitHub Setup Guide

This guide walks you through creating a GitHub repository and connecting it to Cloudflare Pages for automatic deployment.

## Step 1: Create GitHub Repository

### Option A: Via GitHub Web UI

1. Go to https://github.com/new
2. Enter repository name: `gmail-briefer-cloudflare`
3. Choose visibility: **Public** (for free Cloudflare Pages)
4. Click "Create repository"

### Option B: Via Command Line

```bash
# Create repository on GitHub first, then:
git clone https://github.com/yourusername/gmail-briefer-cloudflare.git
cd gmail-briefer-cloudflare

# Add files
git add .
git commit -m "Initial commit: Gmail Briefer for Cloudflare"
git push origin main
```

## Step 2: Push Code to GitHub

```bash
# Navigate to the project directory
cd /home/ubuntu/gmail-briefer-cloudflare

# Initialize git (if not already done)
git init
git add .
git commit -m "Initial commit: Gmail Briefer for Cloudflare"

# Add remote repository
git remote add origin https://github.com/yourusername/gmail-briefer-cloudflare.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Step 3: Connect to Cloudflare Pages

1. Go to https://dash.cloudflare.com
2. Click "Pages" in the left sidebar
3. Click "Create a project"
4. Choose "Connect to Git"
5. Select your GitHub account and authorize Cloudflare
6. Select the `gmail-briefer-cloudflare` repository
7. Click "Begin setup"

### Configure Build Settings

- **Framework preset**: None
- **Build command**: `pnpm run build`
- **Build output directory**: `dist`
- **Root directory**: `/` (leave blank)

### Set Environment Variables

In the "Environment variables" section, add:

```
DATABASE_URL=mysql://user:password@host/database
JWT_SECRET=your-random-secret-key-min-32-chars
CLOUDFLARE_ACCOUNT_ID=your-account-id
CLOUDFLARE_ACCESS_KEY_ID=your-r2-key
CLOUDFLARE_SECRET_ACCESS_KEY=your-r2-secret
CLOUDFLARE_BUCKET_NAME=gmail-briefer
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-secret
GOOGLE_REFRESH_TOKEN=your-refresh-token
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

**Note**: Add these for both "Production" and "Preview" environments.

### Deploy

Click "Save and Deploy" - Cloudflare will build and deploy your app!

## Step 4: Custom Domain (Optional)

1. In Cloudflare Pages project settings
2. Go to "Custom domains"
3. Add your domain (e.g., `gmail-briefer.com`)
4. Follow DNS setup instructions

## Step 5: Automatic Deployments

Every time you push to the `main` branch:

```bash
git add .
git commit -m "Your changes"
git push origin main
```

Cloudflare automatically builds and deploys! 🚀

## Troubleshooting

### Build Fails
Check the build logs in Cloudflare Pages dashboard:
1. Go to your project
2. Click "Deployments"
3. Click the failed deployment
4. View "Build log"

Common issues:
- Missing environment variables
- Node.js version too old
- Missing dependencies

### Git Push Fails
```bash
# Verify remote is correct
git remote -v

# Update remote if needed
git remote set-url origin https://github.com/yourusername/gmail-briefer-cloudflare.git

# Try push again
git push origin main
```

### Authentication Issues
```bash
# Generate personal access token on GitHub
# Settings > Developer settings > Personal access tokens

# Use token for authentication
git clone https://yourusername:your-token@github.com/yourusername/gmail-briefer-cloudflare.git
```

## GitHub Actions (CI/CD)

The repository includes `.github/workflows/deploy.yml` which:
- Runs tests on every push
- Builds the project
- Deploys to Cloudflare Pages

View workflow status:
1. Go to your GitHub repository
2. Click "Actions" tab
3. See build status and logs

## Keeping Code Updated

### Pull Latest Changes
```bash
git pull origin main
```

### Create Feature Branch
```bash
git checkout -b feature/my-feature
# Make changes
git add .
git commit -m "Add my feature"
git push origin feature/my-feature
```

Then create a Pull Request on GitHub.

## Secrets Management

### GitHub Secrets (for CI/CD)

1. Go to repository Settings
2. Click "Secrets and variables" > "Actions"
3. Click "New repository secret"
4. Add secrets needed for GitHub Actions

### Cloudflare Secrets (for deployment)

1. Go to Cloudflare Pages project
2. Click "Settings" > "Environment variables"
3. Add production and preview environment variables

## Next Steps

1. ✅ Create GitHub repository
2. ✅ Push code to GitHub
3. ✅ Connect to Cloudflare Pages
4. ✅ Set environment variables
5. ✅ Deploy!

Your Gmail Briefer is now live on Cloudflare! 🎉

---

**Need help?** See [CLOUDFLARE_MIGRATION.md](./CLOUDFLARE_MIGRATION.md) for detailed setup instructions.
