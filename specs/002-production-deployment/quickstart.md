# Quick Start: Production Deployment Infrastructure

## Overview

This guide walks you through setting up production-ready infrastructure for the GarmentLoop e-commerce platform, from local development to production deployment with full monitoring and incident response capabilities.

## Prerequisites

### Required Tools

- **Node.js 20+** with npm
- **Git** for version control
- **GitHub Account** with admin access to repository
- **Vercel Account** (free tier sufficient for initial setup)
- **PostgreSQL Client** (psql) for database operations
- **Docker** (optional, for local testing)

### Required Accounts

1. **Vercel** - https://vercel.com
   - Create account with GitHub authentication
   - Install Vercel CLI: `npm install -g vercel`

2. **Sentry** - https://sentry.io
   - Create account
   - Create new project (Next.js)
   - Save DSN for later

3. **Slack** (optional but recommended)
   - Create workspace or use existing
   - Create dedicated channel: `#garmentloop-alerts`
   - Generate incoming webhook URL

4. **BetterStack** (optional, for uptime monitoring)
   - Create account at https://betterstack.com
   - Free tier supports 10 monitors

### Environment Setup

```bash
# Clone repository
git clone https://github.com/your-org/garmentloop-ecommerce.git
cd garmentloop-ecommerce

# Install dependencies
npm ci

# Copy environment template
cp .env.example .env.local
```

## Phase 1: Local Development Setup

### Step 1: Configure Local Environment

Edit `.env.local` with local development settings:

```bash
# Database (Local SQLite for development)
DATABASE_URL="file:./dev.db"
DIRECT_DATABASE_URL="file:./dev.db"

# Authentication (generate with: openssl rand -base64 32)
NEXTAUTH_SECRET="your-generated-secret"
NEXTAUTH_URL="http://localhost:3000"

# Feature Flags (optional for local)
NEXT_PUBLIC_ENABLE_CHECKOUT=true
NEXT_PUBLIC_ENABLE_WISHLIST=false

# Monitoring (optional for local)
NEXT_PUBLIC_SENTRY_DSN=""
SENTRY_AUTH_TOKEN=""
```

### Step 2: Initialize Database

```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# Seed database with sample data
npm run db:seed
```

### Step 3: Start Development Server

```bash
# Start Next.js development server
npm run dev

# Open browser to http://localhost:3000
# Verify homepage loads with products
```

### Step 4: Run Quality Checks

```bash
# Lint code
npm run lint

# Type check
npm run type-check

# Run unit tests
npm run test:unit

# Run E2E tests
npm run test:e2e
```

**Expected Result**: All checks should pass. If not, fix issues before proceeding.

## Phase 2: Staging Environment Setup

### Step 1: Create Vercel Project

```bash
# Login to Vercel
vercel login

# Link project (first time)
vercel link

# Follow prompts:
# - Set up and deploy? No (we'll configure first)
# - Which scope? Select your team/personal account
# - Link to existing project? No
# - Project name? garmentloop-ecommerce
```

### Step 2: Provision Database (Vercel Postgres)

```bash
# Create Postgres database via Vercel dashboard or CLI
vercel postgres create garmentloop-db

# Region: Select closest to your users (e.g., us-east-1)
# Pricing: Free tier for staging, Pro for production

# Link database to project
vercel env pull .env.staging
```

Alternatively, use Neon, Supabase, or Railway:

**Neon Setup** (Recommended):
1. Go to https://neon.tech
2. Create new project: "garmentloop-staging"
3. Copy connection string
4. Add to Vercel environment variables

### Step 3: Provision Redis (Vercel KV)

```bash
# Create KV store via Vercel dashboard or CLI
vercel kv create garmentloop-cache

# Link to project
vercel env pull .env.staging
```

Alternatively, use Upstash directly:
1. Go to https://upstash.com
2. Create Redis database: "garmentloop-cache"
3. Copy REST URL and token
4. Add to Vercel environment variables

### Step 4: Configure Environment Variables

Add these to Vercel project (Dashboard > Settings > Environment Variables):

```bash
# Database
DATABASE_URL="postgres://..."           # From Neon/Vercel Postgres
DIRECT_DATABASE_URL="postgres://..."    # Same as above

# Redis
UPSTASH_REDIS_REST_URL="https://..."
UPSTASH_REDIS_REST_TOKEN="***"

# Authentication
NEXTAUTH_SECRET="***"                   # Generate new for staging
NEXTAUTH_URL="https://your-staging-url.vercel.app"

# Monitoring
NEXT_PUBLIC_SENTRY_DSN="https://...@sentry.io/..."
SENTRY_AUTH_TOKEN="***"                 # For source maps upload
SENTRY_ORG="your-org"
SENTRY_PROJECT="garmentloop-staging"

# Feature Flags (Vercel Edge Config)
EDGE_CONFIG="https://edge-config.vercel.com/..."

# Slack Alerts (optional)
SLACK_WEBHOOK_URL="https://hooks.slack.com/services/..."
```

**Scope**: Set these for "Preview" and "Development" environments.

### Step 5: Setup Vercel Edge Config (Feature Flags)

```bash
# Create Edge Config
vercel edge-config create garmentloop-flags

# Add initial feature flags via dashboard:
{
  "enableCheckout": true,
  "enableWishlist": false,
  "enableAIRecommendations": false,
  "maintenanceMode": false,
  "maxCartItems": 50
}

# Copy Edge Config connection string
# Add to Vercel environment: EDGE_CONFIG
```

### Step 6: Deploy to Staging

```bash
# Deploy to staging (preview environment)
vercel deploy

# Wait for deployment to complete
# Visit preview URL provided

# Run database migrations on staging
vercel env pull .env.staging
DATABASE_URL=$(grep DATABASE_URL .env.staging | cut -d '=' -f2)
npx prisma migrate deploy

# Seed staging database
npm run db:seed
```

### Step 7: Verify Staging Deployment

**Manual Verification Checklist**:
- [ ] Homepage loads successfully
- [ ] Product listing page shows products
- [ ] Product detail page displays correctly
- [ ] Add to cart functionality works
- [ ] Authentication flow completes
- [ ] Admin panel accessible
- [ ] API health check returns 200: `/api/health`
- [ ] Sentry receives test error
- [ ] Feature flags work (test maintenance mode)

**Automated Verification**:
```bash
# Run E2E tests against staging
PLAYWRIGHT_TEST_BASE_URL="https://your-staging-url.vercel.app" npm run test:e2e

# Check health endpoint
curl https://your-staging-url.vercel.app/api/health
```

## Phase 3: Production Deployment

### Step 1: Configure Production Environment

Add production-specific environment variables in Vercel Dashboard:

```bash
# Database - Production tier with backups enabled
DATABASE_URL="postgres://production..."
DIRECT_DATABASE_URL="postgres://production..."

# Redis - Production tier with persistence
UPSTASH_REDIS_REST_URL="https://production..."
UPSTASH_REDIS_REST_TOKEN="***"

# Authentication - New secret for production
NEXTAUTH_SECRET="***"                   # Generate new for production
NEXTAUTH_URL="https://garmentloop.com"  # Your production domain

# Monitoring - Production project
NEXT_PUBLIC_SENTRY_DSN="https://...@sentry.io/..."
SENTRY_AUTH_TOKEN="***"
SENTRY_ORG="your-org"
SENTRY_PROJECT="garmentloop-production"

# Feature Flags - Production Edge Config
EDGE_CONFIG="https://edge-config.vercel.com/production..."

# Slack Alerts - Production channel
SLACK_WEBHOOK_URL="https://hooks.slack.com/services/production..."

# External Services
STRIPE_SECRET_KEY="sk_live_..."         # Production Stripe key
SENDGRID_API_KEY="SG...."               # Email service
```

**Scope**: Set these ONLY for "Production" environment.

### Step 2: Configure Custom Domain

```bash
# Add domain in Vercel Dashboard
# Settings > Domains > Add Domain
# Domain: garmentloop.com
# Redirect www to apex: Yes

# Update DNS records (at your registrar):
# A record: @ -> 76.76.21.21
# CNAME record: www -> cname.vercel-dns.com

# Wait for SSL certificate provisioning (automatic)
# Verify: https://garmentloop.com loads with valid SSL
```

### Step 3: Setup GitHub Actions CI/CD

Create `.github/workflows/production.yml`:

```yaml
name: Production CI/CD

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  quality-checks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Lint
        run: npm run lint

      - name: Type check
        run: npm run type-check

      - name: Unit tests
        run: npm run test:unit

      - name: Build
        run: npm run build

  deploy-preview:
    needs: quality-checks
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Deploy to Vercel Preview
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          scope: ${{ secrets.VERCEL_ORG_ID }}

  e2e-tests:
    needs: deploy-preview
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Install Playwright
        run: npx playwright install --with-deps

      - name: Run E2E tests
        run: npm run test:e2e
        env:
          PLAYWRIGHT_TEST_BASE_URL: ${{ needs.deploy-preview.outputs.preview-url }}

  deploy-production:
    needs: quality-checks
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4

      - name: Deploy to Vercel Production
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
          scope: ${{ secrets.VERCEL_ORG_ID }}

      - name: Run database migrations
        run: npx prisma migrate deploy
        env:
          DATABASE_URL: ${{ secrets.PRODUCTION_DATABASE_URL }}
```

### Step 4: Configure GitHub Secrets

Add these secrets to GitHub repository (Settings > Secrets > Actions):

```bash
VERCEL_TOKEN              # From Vercel account settings
VERCEL_ORG_ID             # From vercel.json or Vercel dashboard
VERCEL_PROJECT_ID         # From vercel.json or Vercel dashboard
PRODUCTION_DATABASE_URL   # Production database connection string
```

### Step 5: Deploy to Production

```bash
# Merge to main branch (after PR approval)
git checkout main
git pull origin main
git merge feature-branch
git push origin main

# GitHub Actions will automatically:
# 1. Run quality checks
# 2. Deploy to Vercel production
# 3. Run database migrations

# Monitor deployment in:
# - GitHub Actions tab
# - Vercel dashboard
# - Slack #garmentloop-alerts channel
```

### Step 6: Verify Production Deployment

**Critical Verification Checklist**:
- [ ] Homepage loads at https://garmentloop.com
- [ ] SSL certificate valid (green padlock)
- [ ] Product catalog loads
- [ ] Search functionality works
- [ ] User registration/login works
- [ ] Add to cart and checkout flow complete
- [ ] Payment processing works (test mode)
- [ ] Admin panel accessible
- [ ] API endpoints respond correctly
- [ ] Error tracking active in Sentry
- [ ] Analytics tracking in Vercel dashboard
- [ ] Uptime monitor receiving pings

**Automated Verification**:
```bash
# Health check
curl https://garmentloop.com/api/health

# Performance test
curl -w "@curl-format.txt" -o /dev/null -s https://garmentloop.com

# Smoke tests
npm run test:smoke -- --base-url=https://garmentloop.com
```

## Phase 4: Monitoring Setup

### Step 1: Configure Sentry Monitoring

```bash
# Install Sentry SDK (already in package.json)
npm install @sentry/nextjs

# Create Sentry config files (already exist)
# - sentry.client.config.ts
# - sentry.server.config.ts
# - sentry.edge.config.ts

# Test Sentry integration
# Visit: https://garmentloop.com/api/test-sentry
# Verify error appears in Sentry dashboard
```

**Sentry Alert Configuration**:
1. Go to Sentry project settings
2. Create alert rules:
   - Error rate > 1% for 5 minutes → Slack alert
   - New issue with high volume → Slack alert
   - Performance degradation → Email alert

### Step 2: Setup Uptime Monitoring

**BetterStack Configuration**:
1. Go to https://betterstack.com/uptime
2. Add monitors:
   - **Homepage**: https://garmentloop.com (every 60s)
   - **API Health**: https://garmentloop.com/api/health (every 60s)
   - **Product API**: https://garmentloop.com/api/v1/products (every 5 minutes)
3. Configure notifications:
   - Slack: #garmentloop-alerts
   - Email: ops@garmentloop.com
   - SMS: For SEV1 only

### Step 3: Configure Vercel Analytics

```bash
# Already integrated via Analytics component in layout.tsx
# View analytics in Vercel dashboard:
# - Real-time visitors
# - Page views
# - Top pages
# - Referrers
# - Device breakdown
```

### Step 4: Setup Slack Alerts

Create Slack workflow automation:
1. Sentry errors → #garmentloop-alerts
2. Deployment status → #deployments
3. Uptime alerts → #garmentloop-alerts
4. GitHub Actions failures → #deployments

Test Slack integration:
```bash
# Send test alert
curl -X POST $SLACK_WEBHOOK_URL \
  -H 'Content-Type: application/json' \
  -d '{"text":"Test alert from GarmentLoop monitoring"}'
```

## Phase 5: Backup Configuration

### Step 1: Enable Automated Database Backups

**Vercel Postgres** (automatic):
- Daily backups enabled by default
- 7-day retention on free tier
- 30-day retention on Pro tier
- Point-in-time recovery available

**Neon** (automatic):
- Daily backups included
- Configure retention in dashboard
- Enable branch backups for testing

**Custom Backup Script** (optional for additional safety):
```bash
# scripts/backup-db.sh
#!/bin/bash
set -e

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_NAME="garmentloop_${TIMESTAMP}.sql.gz"

# Dump database
pg_dump $PRODUCTION_DATABASE_URL | gzip > "/tmp/${BACKUP_NAME}"

# Upload to S3 (configure AWS CLI first)
aws s3 cp "/tmp/${BACKUP_NAME}" "s3://garmentloop-backups/${BACKUP_NAME}"

# Cleanup
rm "/tmp/${BACKUP_NAME}"

echo "Backup completed: ${BACKUP_NAME}"
```

### Step 2: Test Backup Restoration

```bash
# Download latest backup
aws s3 cp s3://garmentloop-backups/latest.sql.gz /tmp/restore.sql.gz

# Create staging database
createdb garmentloop_restore_test

# Restore backup
gunzip -c /tmp/restore.sql.gz | psql $STAGING_DATABASE_URL

# Verify data integrity
psql $STAGING_DATABASE_URL -c "SELECT COUNT(*) FROM products;"

# Cleanup
dropdb garmentloop_restore_test
rm /tmp/restore.sql.gz
```

**Schedule**: Test restoration monthly, document restoration time.

## Phase 6: Runbook Creation

### Create Essential Runbooks

1. **Incident Response Runbook** (`docs/runbooks/incident-response.md`)
2. **Deployment Rollback** (`docs/runbooks/deployment-rollback.md`)
3. **Database Restoration** (`docs/runbooks/database-restore.md`)
4. **Feature Flag Management** (`docs/runbooks/feature-flags.md`)

See `specs/002-production-deployment/contracts/` for runbook templates.

## Verification Procedures

### Daily Health Check

```bash
# Automated daily check script
#!/bin/bash

# Check production health
curl -f https://garmentloop.com/api/health || exit 1

# Check database connectivity
psql $PRODUCTION_DATABASE_URL -c "SELECT 1" || exit 1

# Check Redis connectivity
redis-cli -u $UPSTASH_REDIS_REST_URL ping || exit 1

echo "All health checks passed"
```

### Weekly Review Checklist

- [ ] Review Sentry error trends
- [ ] Check uptime percentage (target: 99.9%)
- [ ] Review deployment frequency and success rate
- [ ] Verify backup completion for last 7 days
- [ ] Check performance metrics (Web Vitals)
- [ ] Review feature flag usage
- [ ] Update runbooks if needed

### Monthly Procedures

- [ ] Test backup restoration
- [ ] Review and rotate secrets
- [ ] Update dependencies (`npm audit`, `npm outdated`)
- [ ] Review incident postmortems
- [ ] Update disaster recovery plan
- [ ] Conduct deployment drill

## Troubleshooting

### Common Issues

**Issue**: Deployment fails with "Build Error"
```bash
# Check build logs in Vercel dashboard
# Common causes:
# - Environment variable missing
# - TypeScript errors
# - Dependency issues

# Fix:
vercel logs [deployment-url]
npm run build  # Test locally first
```

**Issue**: Database connection timeout
```bash
# Check connection string
echo $DATABASE_URL

# Test connectivity
psql $DATABASE_URL -c "SELECT 1"

# Check connection pool settings in prisma/schema.prisma
```

**Issue**: High error rate in Sentry
```bash
# Filter errors by environment
# Group by error type
# Check deployment correlation
# Rollback if necessary
vercel rollback
```

**Issue**: Feature flag not updating
```bash
# Check Edge Config sync status
vercel edge-config ls

# Force sync
vercel edge-config update garmentloop-flags --item enableCheckout=true
```

## Next Steps

After completing this quickstart:

1. **Security Hardening**: Review security checklist in `contracts/infrastructure-checklist.yaml`
2. **Performance Optimization**: Implement caching strategies from research.md
3. **Scaling Preparation**: Review auto-scaling configuration
4. **Documentation**: Complete runbooks for all procedures
5. **Team Training**: Conduct incident response drill

## Support

- **Documentation**: See `specs/002-production-deployment/` directory
- **Runbooks**: See `docs/runbooks/` directory
- **Slack**: #garmentloop-support
- **On-call**: PagerDuty rotation
- **Emergency**: ops@garmentloop.com
