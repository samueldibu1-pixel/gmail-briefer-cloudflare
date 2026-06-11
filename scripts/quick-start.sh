#!/bin/bash

# Gmail Briefer - Quick Start Script
# This script sets up the project for local testing

set -e

echo "🚀 Gmail Briefer - Quick Start"
echo "=============================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed"
    echo "Please install Node.js 20+ from https://nodejs.org"
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Check if pnpm is installed
if ! command -v pnpm &> /dev/null; then
    echo "📦 Installing pnpm..."
    npm install -g pnpm
fi

echo "✅ pnpm version: $(pnpm --version)"
echo ""

# Install dependencies
echo "📥 Installing dependencies..."
pnpm install

echo ""
echo "📝 Setting up environment variables..."

# Create .env.local if it doesn't exist
if [ ! -f .env.local ]; then
    cat > .env.local << 'ENVFILE'
# Database (use PlanetScale, Supabase, or local MySQL)
DATABASE_URL=mysql://user:password@localhost/gmail_briefer

# JWT Secret for authentication
JWT_SECRET=your-super-secret-key-change-this-32-chars-min

# Gmail API (get from Google Cloud Console)
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REFRESH_TOKEN=your-refresh-token

# SMTP Configuration (for sending emails)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Cloudflare R2 (optional)
CLOUDFLARE_ACCOUNT_ID=your-account-id
CLOUDFLARE_ACCESS_KEY_ID=your-key
CLOUDFLARE_SECRET_ACCESS_KEY=your-secret
CLOUDFLARE_BUCKET_NAME=gmail-briefer
ENVFILE
    echo "✅ Created .env.local"
    echo "⚠️  Please edit .env.local with your credentials"
else
    echo "✅ .env.local already exists"
fi

echo ""
echo "📚 Next steps:"
echo "1. Edit .env.local with your database and Gmail API credentials"
echo "2. Run: pnpm run dev"
echo "3. Visit: http://localhost:3000"
echo "4. Register with email/password"
echo "5. Go to Settings to add Gmail API credentials"
echo "6. Click 'Fetch Gmail' to sync your inbox"
echo ""
echo "📖 For detailed setup, see:"
echo "   - GMAIL_API_SETUP.md (Gmail API configuration)"
echo "   - CLOUDFLARE_MIGRATION.md (Full deployment guide)"
echo ""
echo "✨ Ready to go!"
