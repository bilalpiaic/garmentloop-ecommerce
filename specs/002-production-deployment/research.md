# Research: Production Deployment Infrastructure

## 1. Infrastructure Provisioning for Vercel Platform

### Vercel Platform Architecture
- **Serverless Functions**: Automatic scaling with 0-to-N instances
- **Edge Network**: Global CDN with 100+ edge locations
- **Build System**: Incremental Static Regeneration (ISR) support
- **Environment Isolation**: Preview, staging, and production environments

### Infrastructure as Code Approach
```yaml
# vercel.json configuration
{
  "version": 2,
  "framework": "nextjs",
  "buildCommand": "npm run build",
  "installCommand": "npm ci",
  "regions": ["iad1", "sfo1"],  # US East & West
  "env": {
    # Environment variables from Vercel dashboard
  }
}
```

### Database Provisioning Options
1. **Vercel Postgres** (Neon-powered)
   - Serverless PostgreSQL with automatic scaling
   - Built-in connection pooling
   - Same region as compute for low latency
   - Automated daily backups

2. **External PostgreSQL** (Supabase, Railway, AWS RDS)
   - More control over backup schedules
   - Geographic replication capabilities
   - Higher cost but better for large datasets

### Redis Provisioning Options
1. **Vercel KV** (Upstash-powered)
   - Redis-compatible key-value store
   - Serverless with per-request pricing
   - Global replication support
   - Built-in Vercel dashboard integration

2. **External Redis** (Upstash, Redis Cloud, AWS ElastiCache)
   - More configuration options
   - Better for complex Redis features (pub/sub, streams)

## 2. GitHub Actions CI/CD with Vercel

### Pipeline Architecture
```
┌─────────────┐
│   PR Open   │
└──────┬──────┘
       │
       ▼
┌─────────────────┐
│  Code Quality   │
│  - Lint         │
│  - Type Check   │
│  - Unit Tests   │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│ Preview Deploy  │
│ (Vercel)        │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│  E2E Tests      │
│  (Playwright)   │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│  Merge to Main  │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│ Production      │
│ Deploy (Vercel) │
└─────────────────┘
```

### Best Practices
1. **Vercel Integration Token**: Use project-scoped tokens, not personal tokens
2. **Preview Deployments**: Automatic for all PRs with unique URLs
3. **Production Protection**: Require approval for production deployments
4. **Deployment Slots**: Use Vercel aliases for blue-green deployments
5. **Build Cache**: Leverage Vercel's remote caching for faster builds
6. **Environment Variables**: Sync via Vercel CLI or GitHub Actions

### Sample GitHub Actions Workflow
```yaml
name: CI/CD Pipeline
on:
  pull_request:
  push:
    branches: [main]

jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm run test:unit

  deploy-preview:
    needs: quality
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}

  e2e-tests:
    needs: deploy-preview
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npm run test:e2e
        env:
          PLAYWRIGHT_TEST_BASE_URL: ${{ steps.deploy.outputs.preview-url }}

  deploy-production:
    needs: quality
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-args: '--prod'
```

## 3. Database Backup Strategies

### Backup Requirements
- **RPO (Recovery Point Objective)**: Maximum 1 hour of data loss
- **RTO (Recovery Time Objective)**: Maximum 4 hours to restore
- **Retention**: 30 days of daily backups, 12 months of monthly backups
- **Geographic Separation**: Same continent, different availability zone

### Automated Backup Strategy

#### Option A: Vercel Postgres (Neon) Backups
- **Automated Daily Backups**: Included by default
- **Point-in-Time Recovery**: Up to 7 days on paid plans
- **Geographic Replication**: Neon handles this automatically
- **Limitations**: Less control over backup schedule and retention

#### Option B: Custom Backup Solution
```bash
#!/bin/bash
# Automated PostgreSQL backup script

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_NAME="garmentloop_${TIMESTAMP}.sql.gz"
S3_BUCKET="s3://garmentloop-backups-us-east"

# Dump database
pg_dump $DATABASE_URL | gzip > "/tmp/${BACKUP_NAME}"

# Upload to S3 (different region for geographic separation)
aws s3 cp "/tmp/${BACKUP_NAME}" "${S3_BUCKET}/${BACKUP_NAME}" \
  --storage-class GLACIER_IR \
  --region us-west-2

# Verify backup integrity
aws s3api head-object --bucket garmentloop-backups-us-east --key "${BACKUP_NAME}"

# Cleanup local file
rm "/tmp/${BACKUP_NAME}"

# Rotate old backups (keep 30 days)
aws s3 ls "${S3_BUCKET}/" | while read -r line; do
  BACKUP_DATE=$(echo $line | awk '{print $1}')
  if [ $(date -d "${BACKUP_DATE}" +%s) -lt $(date -d '30 days ago' +%s) ]; then
    BACKUP_FILE=$(echo $line | awk '{print $4}')
    aws s3 rm "${S3_BUCKET}/${BACKUP_FILE}"
  fi
done
```

### Backup Testing Procedure
1. **Monthly Restoration Test**: Restore backup to staging environment
2. **Integrity Verification**: Run data consistency checks
3. **Performance Test**: Measure restoration time
4. **Documentation**: Update runbook with actual restoration times

### Geographic Separation Options
- **Primary Database**: US East (Virginia - us-east-1)
- **Backup Storage**: US West (Oregon - us-west-2)
- **Alternative**: US East (Ohio - us-east-2)

## 4. Redis Caching Patterns for Next.js

### Caching Strategy Overview
```
┌──────────────────────────────────────────────────────┐
│                   Next.js Application                │
├──────────────────────────────────────────────────────┤
│  Cache Layer 1: React Cache (per-request)           │
│  Cache Layer 2: Next.js Data Cache (persistent)     │
│  Cache Layer 3: Redis (shared across instances)     │
│  Cache Layer 4: CDN (Vercel Edge Cache)             │
└──────────────────────────────────────────────────────┘
```

### Redis Use Cases

#### 1. Session Storage
```typescript
// lib/cache/session.ts
import { redis } from '@/lib/db/redis';

export async function setSession(sessionId: string, data: SessionData) {
  await redis.setex(
    `session:${sessionId}`,
    3600, // 1 hour TTL
    JSON.stringify(data)
  );
}

export async function getSession(sessionId: string): Promise<SessionData | null> {
  const data = await redis.get(`session:${sessionId}`);
  return data ? JSON.parse(data) : null;
}
```

#### 2. API Rate Limiting
```typescript
// lib/cache/rate-limit.ts
import { redis } from '@/lib/db/redis';

export async function checkRateLimit(
  identifier: string,
  limit: number,
  window: number
): Promise<{ allowed: boolean; remaining: number }> {
  const key = `rate-limit:${identifier}`;

  const current = await redis.incr(key);

  if (current === 1) {
    await redis.expire(key, window);
  }

  return {
    allowed: current <= limit,
    remaining: Math.max(0, limit - current)
  };
}
```

#### 3. Product Catalog Cache
```typescript
// lib/cache/products.ts
import { redis } from '@/lib/db/redis';
import { prisma } from '@/lib/db/client';

export async function getCachedProduct(slug: string) {
  const cacheKey = `product:${slug}`;

  // Try cache first
  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  // Fallback to database
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { category: true, variants: true }
  });

  if (product) {
    // Cache for 5 minutes
    await redis.setex(cacheKey, 300, JSON.stringify(product));
  }

  return product;
}
```

#### 4. Cache Invalidation Strategy
```typescript
// lib/cache/invalidation.ts
import { redis } from '@/lib/db/redis';

export async function invalidateProductCache(slug: string) {
  await redis.del(`product:${slug}`);
  await redis.del(`product-list:*`); // Clear list caches
}

export async function invalidateCategoryCache(categorySlug: string) {
  const keys = await redis.keys(`category:${categorySlug}:*`);
  if (keys.length > 0) {
    await redis.del(...keys);
  }
}
```

### Cache-Aside Pattern
1. Application requests data
2. Check Redis cache
3. If cache hit: return data
4. If cache miss: query database, store in cache, return data

### Write-Through Pattern
1. Application writes data
2. Update database
3. Update cache simultaneously
4. Return success

### Time-to-Live (TTL) Guidelines
- **Session Data**: 1-24 hours
- **Product Catalog**: 5-15 minutes
- **Category Data**: 30 minutes
- **Rate Limit Counters**: 60 seconds - 1 hour
- **API Responses**: 1-5 minutes

## 5. Monitoring Integration Patterns

### Sentry Error Tracking

#### Setup and Configuration
```typescript
// sentry.client.config.ts
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NEXT_PUBLIC_VERCEL_ENV || 'development',
  tracesSampleRate: 0.1, // 10% of transactions
  profilesSampleRate: 0.1, // 10% of profiles
  replaysOnErrorSampleRate: 1.0, // 100% of errors
  replaysSessionSampleRate: 0.1, // 10% of sessions

  beforeSend(event, hint) {
    // Filter out sensitive data
    if (event.request) {
      delete event.request.cookies;
      delete event.request.headers?.['authorization'];
    }
    return event;
  },

  integrations: [
    Sentry.browserTracingIntegration(),
    Sentry.replayIntegration(),
  ],
});
```

#### Error Categorization
- **Level 1 (Critical)**: Payment processing failures, data corruption
- **Level 2 (High)**: Authentication failures, API timeouts
- **Level 3 (Medium)**: UI rendering errors, slow queries
- **Level 4 (Low)**: Non-critical validation errors

### Uptime Monitoring

#### BetterStack (formerly Better Uptime)
```yaml
# Monitoring endpoints
endpoints:
  - name: Homepage
    url: https://garmentloop.com
    method: GET
    check_frequency: 60s
    timeout: 10s

  - name: API Health
    url: https://garmentloop.com/api/health
    method: GET
    check_frequency: 60s
    expected_status: 200

  - name: Database Health
    url: https://garmentloop.com/api/health/db
    method: GET
    check_frequency: 300s
    expected_status: 200
```

### Vercel Analytics Integration
```typescript
// app/layout.tsx
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
```

### Custom Metrics with Vercel Web Vitals
```typescript
// lib/monitoring/vitals.ts
import { onCLS, onFID, onLCP, onFCP, onTTFB } from 'web-vitals';

function sendToAnalytics(metric: Metric) {
  const body = JSON.stringify({
    name: metric.name,
    value: metric.value,
    rating: metric.rating,
    delta: metric.delta,
    id: metric.id,
  });

  // Send to Vercel Analytics
  if (navigator.sendBeacon) {
    navigator.sendBeacon('/api/analytics', body);
  } else {
    fetch('/api/analytics', { body, method: 'POST', keepalive: true });
  }
}

export function reportWebVitals() {
  onCLS(sendToAnalytics);
  onFID(sendToAnalytics);
  onLCP(sendToAnalytics);
  onFCP(sendToAnalytics);
  onTTFB(sendToAnalytics);
}
```

## 6. Feature Flag Implementation with Vercel Edge Config

### Edge Config Overview
- **Global Distribution**: Available at Vercel's edge network
- **Ultra-Low Latency**: < 1ms read times
- **Instant Updates**: No deployment required
- **Type Safety**: SDK with TypeScript support

### Setup and Configuration
```typescript
// lib/feature-flags/client.ts
import { get } from '@vercel/edge-config';

export interface FeatureFlags {
  enableCheckout: boolean;
  enableAIRecommendations: boolean;
  enableWishlist: boolean;
  maintenanceMode: boolean;
  maxCartItems: number;
}

export async function getFeatureFlag<K extends keyof FeatureFlags>(
  key: K
): Promise<FeatureFlags[K]> {
  try {
    const value = await get<FeatureFlags[K]>(key);
    return value ?? getDefaultValue(key);
  } catch (error) {
    console.error(`Failed to fetch feature flag: ${key}`, error);
    return getDefaultValue(key);
  }
}

export async function getAllFeatureFlags(): Promise<FeatureFlags> {
  try {
    const flags = await get<FeatureFlags>('feature-flags');
    return { ...defaultFlags, ...flags };
  } catch (error) {
    console.error('Failed to fetch feature flags', error);
    return defaultFlags;
  }
}

function getDefaultValue<K extends keyof FeatureFlags>(key: K): FeatureFlags[K] {
  const defaults: FeatureFlags = {
    enableCheckout: true,
    enableAIRecommendations: false,
    enableWishlist: false,
    maintenanceMode: false,
    maxCartItems: 50,
  };
  return defaults[key];
}
```

### Edge Middleware for Feature Flags
```typescript
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { get } from '@vercel/edge-config';

export async function middleware(request: NextRequest) {
  // Check maintenance mode
  const maintenanceMode = await get<boolean>('maintenanceMode');

  if (maintenanceMode && !request.nextUrl.pathname.startsWith('/maintenance')) {
    return NextResponse.rewrite(new URL('/maintenance', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|maintenance).*)',
  ],
};
```

### Usage in Components
```typescript
// app/products/page.tsx
import { getFeatureFlag } from '@/lib/feature-flags/client';

export default async function ProductsPage() {
  const enableWishlist = await getFeatureFlag('enableWishlist');

  return (
    <div>
      <ProductList showWishlist={enableWishlist} />
    </div>
  );
}
```

### Gradual Rollout Pattern
```typescript
// lib/feature-flags/rollout.ts
export async function isFeatureEnabledForUser(
  featureKey: string,
  userId: string
): Promise<boolean> {
  const rolloutConfig = await get<{ percentage: number }>(
    `rollout:${featureKey}`
  );

  if (!rolloutConfig) return false;

  // Hash user ID to get consistent random value
  const hash = hashCode(userId);
  const bucket = Math.abs(hash) % 100;

  return bucket < rolloutConfig.percentage;
}

function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return hash;
}
```

## 7. Security Implementation

### Rate Limiting Middleware
```typescript
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

// Create multiple rate limiters for different routes
const rateLimiters = {
  api: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(100, '1 m'), // 100 requests per minute
  }),
  auth: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, '15 m'), // 5 attempts per 15 minutes
  }),
  strict: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1 m'), // 10 requests per minute
  }),
};

export async function middleware(request: NextRequest) {
  const ip = request.ip ?? request.headers.get('x-forwarded-for') ?? 'unknown';

  let limiter: Ratelimit;

  // Select appropriate rate limiter
  if (request.nextUrl.pathname.startsWith('/api/auth')) {
    limiter = rateLimiters.auth;
  } else if (request.nextUrl.pathname.startsWith('/api/admin')) {
    limiter = rateLimiters.strict;
  } else if (request.nextUrl.pathname.startsWith('/api')) {
    limiter = rateLimiters.api;
  } else {
    return NextResponse.next();
  }

  const { success, limit, reset, remaining } = await limiter.limit(ip);

  const response = success
    ? NextResponse.next()
    : NextResponse.json(
        { error: 'Too many requests' },
        { status: 429 }
      );

  // Add rate limit headers
  response.headers.set('X-RateLimit-Limit', limit.toString());
  response.headers.set('X-RateLimit-Remaining', remaining.toString());
  response.headers.set('X-RateLimit-Reset', new Date(reset).toISOString());

  return response;
}
```

### Security Headers
```typescript
// next.config.mjs
const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN',
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'X-XSS-Protection',
    value: '1; mode=block',
  },
  {
    key: 'Referrer-Policy',
    value: 'origin-when-cross-origin',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-eval' 'unsafe-inline' *.vercel-insights.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "connect-src 'self' *.vercel-insights.com *.sentry.io",
    ].join('; '),
  },
];

export default {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },
};
```

### Secrets Management
```bash
# .env.example
# Database
DATABASE_URL=
DIRECT_DATABASE_URL=

# Redis
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

# Authentication
NEXTAUTH_SECRET=
NEXTAUTH_URL=

# Monitoring
SENTRY_DSN=
SENTRY_AUTH_TOKEN=

# Feature Flags
EDGE_CONFIG=

# External Services
SLACK_WEBHOOK_URL=
```

### Audit Logging
```typescript
// lib/audit/logger.ts
import { prisma } from '@/lib/db/client';

export interface AuditLogEntry {
  userId: string;
  action: string;
  resource: string;
  resourceId?: string;
  metadata?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

export async function logAuditEvent(entry: AuditLogEntry) {
  try {
    await prisma.auditLog.create({
      data: {
        ...entry,
        metadata: entry.metadata ? JSON.stringify(entry.metadata) : null,
        timestamp: new Date(),
      },
    });
  } catch (error) {
    console.error('Failed to log audit event:', error);
    // Don't throw - audit logging should not break application flow
  }
}

// Usage examples
await logAuditEvent({
  userId: session.user.id,
  action: 'ORDER_CREATED',
  resource: 'order',
  resourceId: order.id,
  metadata: { total: order.total, items: order.items.length },
  ipAddress: request.ip,
  userAgent: request.headers.get('user-agent'),
});
```

## 8. Incident Response Automation with Slack

### Slack Webhook Integration
```typescript
// lib/alerting/slack.ts
interface SlackMessage {
  text: string;
  blocks?: SlackBlock[];
  attachments?: SlackAttachment[];
}

interface SlackBlock {
  type: string;
  text?: { type: string; text: string };
  fields?: { type: string; text: string }[];
}

interface SlackAttachment {
  color: string;
  fields: { title: string; value: string; short?: boolean }[];
}

export async function sendSlackAlert(
  severity: 'critical' | 'high' | 'medium' | 'low',
  title: string,
  details: Record<string, string>
) {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL;
  if (!webhookUrl) {
    console.warn('SLACK_WEBHOOK_URL not configured');
    return;
  }

  const color = {
    critical: '#FF0000',
    high: '#FF6600',
    medium: '#FFCC00',
    low: '#36A64F',
  }[severity];

  const message: SlackMessage = {
    text: `${getSeverityEmoji(severity)} ${title}`,
    attachments: [
      {
        color,
        fields: Object.entries(details).map(([title, value]) => ({
          title,
          value,
          short: true,
        })),
      },
    ],
  };

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
    });

    if (!response.ok) {
      throw new Error(`Slack API error: ${response.statusText}`);
    }
  } catch (error) {
    console.error('Failed to send Slack alert:', error);
  }
}

function getSeverityEmoji(severity: string): string {
  const emojis = {
    critical: ':rotating_light:',
    high: ':warning:',
    medium: ':large_orange_diamond:',
    low: ':information_source:',
  };
  return emojis[severity as keyof typeof emojis] || ':bell:';
}
```

### Automated Incident Detection
```typescript
// lib/alerting/incident-detection.ts
import { sendSlackAlert } from './slack';
import * as Sentry from '@sentry/nextjs';

export async function detectAndAlertIncident(
  type: 'error-spike' | 'slow-response' | 'high-traffic' | 'service-down',
  metrics: Record<string, any>
) {
  const incident = await classifyIncident(type, metrics);

  // Log to Sentry
  Sentry.captureMessage(`Incident detected: ${incident.title}`, {
    level: incident.severity,
    tags: { incident_type: type },
    contexts: { metrics },
  });

  // Send Slack alert
  await sendSlackAlert(
    incident.severity,
    incident.title,
    {
      'Incident Type': type,
      'Detected At': new Date().toISOString(),
      'Environment': process.env.NEXT_PUBLIC_VERCEL_ENV || 'unknown',
      ...incident.details,
    }
  );

  // Create incident record
  await prisma.incident.create({
    data: {
      type,
      severity: incident.severity,
      title: incident.title,
      description: JSON.stringify(metrics),
      status: 'open',
      detectedAt: new Date(),
    },
  });
}

async function classifyIncident(
  type: string,
  metrics: Record<string, any>
): Promise<{ title: string; severity: string; details: Record<string, string> }> {
  switch (type) {
    case 'error-spike':
      return {
        title: 'Error Rate Spike Detected',
        severity: metrics.errorRate > 10 ? 'critical' : 'high',
        details: {
          'Error Rate': `${metrics.errorRate}%`,
          'Threshold': '5%',
          'Affected Routes': metrics.routes?.join(', ') || 'Multiple',
        },
      };

    case 'slow-response':
      return {
        title: 'Slow Response Times Detected',
        severity: metrics.p95Latency > 5000 ? 'high' : 'medium',
        details: {
          'P95 Latency': `${metrics.p95Latency}ms`,
          'Threshold': '2000ms',
          'Affected Endpoints': metrics.endpoints?.join(', ') || 'Multiple',
        },
      };

    case 'high-traffic':
      return {
        title: 'Unusual Traffic Spike',
        severity: 'medium',
        details: {
          'Current RPS': metrics.requestsPerSecond.toString(),
          'Normal RPS': metrics.baselineRps.toString(),
          'Increase': `${metrics.increasePercent}%`,
        },
      };

    case 'service-down':
      return {
        title: 'Service Unavailable',
        severity: 'critical',
        details: {
          'Service': metrics.serviceName,
          'Last Success': metrics.lastSuccessAt,
          'Error': metrics.errorMessage,
        },
      };

    default:
      return {
        title: 'Unknown Incident',
        severity: 'low',
        details: metrics,
      };
  }
}
```

### Health Check Endpoint
```typescript
// app/api/health/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/client';
import { redis } from '@/lib/db/redis';

export async function GET() {
  const checks = {
    database: false,
    redis: false,
    timestamp: new Date().toISOString(),
  };

  try {
    // Check database
    await prisma.$queryRaw`SELECT 1`;
    checks.database = true;
  } catch (error) {
    console.error('Database health check failed:', error);
  }

  try {
    // Check Redis
    await redis.ping();
    checks.redis = true;
  } catch (error) {
    console.error('Redis health check failed:', error);
  }

  const isHealthy = checks.database && checks.redis;

  return NextResponse.json(checks, {
    status: isHealthy ? 200 : 503,
  });
}
```

### On-Call Runbook Integration
```typescript
// lib/runbook/index.ts
export interface RunbookEntry {
  id: string;
  incidentType: string;
  title: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  steps: RunbookStep[];
  escalationPath: string[];
  rollbackProcedure?: string;
}

export interface RunbookStep {
  order: number;
  description: string;
  command?: string;
  expectedOutcome: string;
  troubleshooting?: string;
}

export async function getRunbook(incidentType: string): Promise<RunbookEntry | null> {
  // Fetch from database or file system
  return await prisma.runbook.findFirst({
    where: { incidentType },
    include: { steps: { orderBy: { order: 'asc' } } },
  });
}

export async function attachRunbookToIncident(incidentId: string, incidentType: string) {
  const runbook = await getRunbook(incidentType);

  if (runbook) {
    await sendSlackAlert('medium', 'Runbook Attached to Incident', {
      'Incident ID': incidentId,
      'Runbook': runbook.title,
      'First Step': runbook.steps[0]?.description || 'N/A',
      'Escalation': runbook.escalationPath.join(' → '),
    });
  }
}
```

## Summary

This research document covers all critical aspects of production deployment infrastructure for the GarmentLoop e-commerce platform:

1. **Infrastructure Provisioning**: Vercel-native approach with PostgreSQL and Redis
2. **CI/CD**: GitHub Actions integration with automated testing and deployment
3. **Database Backups**: Automated, geographically separated backup strategy
4. **Redis Caching**: Multi-layer caching patterns for optimal performance
5. **Monitoring**: Sentry error tracking with uptime monitoring
6. **Feature Flags**: Vercel Edge Config for instant feature control
7. **Security**: Rate limiting, security headers, audit logging, and secrets management
8. **Incident Response**: Slack-based alerting with automated detection and runbook integration

All solutions are designed to work seamlessly with Vercel's platform while maintaining production-grade reliability, security, and observability.
