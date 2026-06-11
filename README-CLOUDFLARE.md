# Gmail Briefer - Free Cloudflare Deployment

A premium email dashboard that syncs with your Gmail inbox, powered by Cloudflare. **Completely free to host and run.**

## Features

✨ **Email Management**
- Real-time Gmail inbox sync
- Smart importance scoring (urgent, important, normal)
- Archive, restore, mark as read
- Bulk actions and CSV/JSON export

✉️ **Compose & Reply**
- Send emails directly from the dashboard
- Reply to emails inline
- SMTP support (Gmail, Outlook, custom)

🎨 **Premium UI**
- Dark/light theme with smooth transitions
- Responsive design (mobile, tablet, desktop)
- Real-time filtering and sorting
- Email statistics dashboard

⚡ **Zero Cost**
- Cloudflare Pages: Free hosting
- R2 Storage: Free tier (10GB/month)
- Database: Free tier options
- Gmail API: Free
- **Total: $0/month**

## Quick Start

### 1. Prerequisites
- GitHub account
- Cloudflare account (free)
- Database (PlanetScale, Supabase, or Railway - all free)
- Gmail account

### 2. One-Click Setup

```bash
# Clone this repository
git clone https://github.com/yourusername/gmail-briefer-cloudflare.git
cd gmail-briefer-cloudflare

# Install dependencies
pnpm install

# Set up environment variables (see .env.example)
cp .env.example .env.local

# Run locally
pnpm run dev
```

### 3. Deploy to Cloudflare

1. Push to GitHub
2. Connect repository to Cloudflare Pages
3. Set environment variables in Cloudflare dashboard
4. Deploy!

**Full setup guide:** See [CLOUDFLARE_MIGRATION.md](./CLOUDFLARE_MIGRATION.md)

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                  Cloudflare Pages (Free)                │
│  ┌──────────────────────────────────────────────────┐   │
│  │  React Frontend + Express Backend (Node.js)      │   │
│  │  - Email Dashboard                               │   │
│  │  - Compose/Reply UI                              │   │
│  │  - Local JWT Authentication                      │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
         │                    │                    │
         ▼                    ▼                    ▼
    ┌─────────┐          ┌──────────┐        ┌──────────┐
    │ Database│          │ Gmail API│        │ R2 Files │
    │(Free)   │          │(Free)    │        │(Free)    │
    └─────────┘          └──────────┘        └──────────┘
```

## Configuration

### Environment Variables

```env
# Database (PlanetScale, Supabase, Railway)
DATABASE_URL=mysql://user:password@host/database

# Authentication
JWT_SECRET=your-secret-key-min-32-characters

# Cloudflare R2 (optional, for file storage)
CLOUDFLARE_ACCOUNT_ID=your-account-id
CLOUDFLARE_ACCESS_KEY_ID=your-key
CLOUDFLARE_SECRET_ACCESS_KEY=your-secret
CLOUDFLARE_BUCKET_NAME=gmail-briefer

# Gmail API (for fetching emails)
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-secret
GOOGLE_REFRESH_TOKEN=your-refresh-token

# SMTP (for sending emails)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

## Development

```bash
# Install dependencies
pnpm install

# Start dev server
pnpm run dev

# Run tests
pnpm run test

# Build for production
pnpm run build

# Type check
pnpm run check

# Format code
pnpm run format
```

## Database Setup

### Using PlanetScale (Recommended)

```bash
# Create account at https://planetscale.com
# Create database
# Get connection string
# Add to .env.local

# Run migrations
pnpm run db:push
```

### Using Supabase

```bash
# Create account at https://supabase.com
# Create project
# Get PostgreSQL connection string
# Add to .env.local

# Run migrations
pnpm run db:push
```

## Gmail API Setup

1. Go to https://console.cloud.google.com
2. Create new project
3. Enable Gmail API
4. Create OAuth 2.0 credentials (Desktop app)
5. Get refresh token using OAuth 2.0 playground
6. Add credentials to environment variables

## SMTP Setup (Gmail)

1. Enable 2-factor authentication on Gmail
2. Create app password: https://myaccount.google.com/apppasswords
3. Use app password in SMTP_PASSWORD

## Deployment

### Automatic (GitHub Actions)

Push to main branch - Cloudflare automatically deploys!

```bash
git push origin main
```

### Manual

```bash
# Build
pnpm run build

# Deploy via Wrangler
pnpm run deploy
```

## Cost Analysis

| Service | Free Tier | Cost |
|---------|-----------|------|
| Cloudflare Pages | Unlimited | $0 |
| Cloudflare R2 | 10GB/month | $0 |
| PlanetScale | 5GB | $0 |
| Gmail API | 15M requests/month | $0 |
| SMTP (Gmail) | Unlimited | $0 |
| **Total** | | **$0/month** |

## Features Breakdown

### Dashboard
- Email list with real-time sync
- Importance level badges
- Sender and subject search
- Filtering by importance/sender/keywords
- Sorting by date/importance/sender
- Email statistics (total, urgent, important, normal)

### Email Management
- Archive/restore emails
- Mark as read/unread
- Dismiss emails
- Bulk actions (select multiple)
- Export to CSV/JSON/Markdown

### Compose
- Send emails via SMTP
- Reply to emails inline
- Rich text support
- Recipient validation

### Settings
- User profile
- Credentials management (SMTP, Gmail API)
- Theme preferences (dark/light)
- Email preferences

## Troubleshooting

### Build Fails
```bash
# Clear cache and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install
pnpm run build
```

### Database Connection Error
- Verify DATABASE_URL is correct
- Check database is running
- Ensure IP whitelist includes Cloudflare IPs

### Gmail Sync Not Working
- Verify Google credentials
- Check refresh token validity
- Ensure Gmail API is enabled

### R2 Upload Fails
- Verify R2 credentials
- Check bucket exists
- Ensure bucket permissions

## Performance

- **Frontend**: React 19 with Vite (optimized bundle ~200KB)
- **Backend**: Express + tRPC (fast JSON-RPC)
- **Database**: Indexed queries for fast email retrieval
- **Storage**: Cloudflare R2 with CDN caching

## Security

- ✅ JWT tokens with 7-day expiry
- ✅ Password hashing with SHA256
- ✅ HTTPS only (Cloudflare enforced)
- ✅ Secure cookies (HttpOnly, SameSite)
- ✅ CORS protection
- ✅ Input validation with Zod

## Roadmap

- [ ] Email threading (group conversations)
- [ ] Advanced filters (date range, size, etc.)
- [ ] Email templates
- [ ] Scheduled send
- [ ] Email signatures
- [ ] Mobile app
- [ ] Email encryption

## Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT - Feel free to use for personal or commercial projects

## Support

- 📖 [Setup Guide](./CLOUDFLARE_MIGRATION.md)
- 🐛 [Report Issues](https://github.com/yourusername/gmail-briefer-cloudflare/issues)
- 💬 [Discussions](https://github.com/yourusername/gmail-briefer-cloudflare/discussions)

---

**Made with ❤️ for free email management on Cloudflare**
