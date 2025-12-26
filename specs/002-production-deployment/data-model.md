# Data Model: Production Deployment Infrastructure

## Overview

This document defines the operational entities and their relationships for managing production infrastructure, deployments, monitoring, and incident response. These entities are focused on operational metadata, not application business logic.

## Entity Relationship Diagram

```
┌─────────────────────┐
│ InfrastructureService│◄──────┐
└──────────┬──────────┘        │
           │                    │
           │ has many           │ references
           ▼                    │
    ┌─────────────┐      ┌─────┴──────┐
    │   Backup    │      │  Deployment │
    └─────────────┘      └─────┬──────┘
                               │
                               │ triggers
                               ▼
                        ┌──────────────┐
                        │   Incident   │◄────────┐
                        └──────┬───────┘         │
                               │                 │
                               │ references      │ triggers
                               ▼                 │
                        ┌──────────────┐  ┌─────┴──────────┐
                        │ RunbookEntry │  │ MonitoringAlert │
                        └──────────────┘  └────────────────┘
                                                  ▲
                                                  │ monitors
                                                  │
                        ┌─────────────────────────┴────┐
                        │                              │
                  ┌─────┴────────┐          ┌─────────┴────────┐
                  │ FeatureFlag  │          │ SecurityPolicy   │
                  └──────────────┘          └──────────────────┘
                                                     ▲
                                                     │
                                                     │ uses
                                              ┌──────┴──────┐
                                              │   Secret    │
                                              └─────────────┘
```

## 1. InfrastructureService

Represents external infrastructure services (database, cache, CDN) with configuration and status tracking.

### Schema

```prisma
model InfrastructureService {
  id            String   @id @default(cuid())
  name          String   @unique // "postgres-primary", "redis-cache", "vercel-cdn"
  type          ServiceType // DATABASE, CACHE, CDN, STORAGE, COMPUTE
  provider      String   // "vercel", "upstash", "neon", "aws"
  region        String   // "us-east-1", "us-west-2"
  status        ServiceStatus @default(ACTIVE)

  // Configuration
  endpoint      String?  // Connection endpoint
  version       String?  // Service version (e.g., "PostgreSQL 15.3")
  tier          String?  // "free", "pro", "enterprise"

  // Capacity and limits
  maxConnections Int?
  storageGB     Int?
  bandwidthGB   Int?

  // Monitoring
  healthCheckUrl String?
  lastHealthCheck DateTime?
  uptime99      Decimal? @db.Decimal(5, 3) // 99.99% uptime

  // Relationships
  backups       Backup[]
  deployments   Deployment[]
  alerts        MonitoringAlert[]

  // Metadata
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  metadata      Json?    // Additional provider-specific config

  @@index([type, status])
  @@index([provider, region])
}

enum ServiceType {
  DATABASE
  CACHE
  CDN
  STORAGE
  COMPUTE
  MONITORING
  SECRETS_MANAGER
}

enum ServiceStatus {
  ACTIVE
  DEGRADED
  MAINTENANCE
  OUTAGE
  RETIRED
}
```

### Business Rules

1. Each service must have a unique name
2. Health check URLs should be pinged every 60 seconds
3. Status transitions should trigger alerts
4. Services in OUTAGE status trigger critical incidents
5. RETIRED services cannot be used in new deployments

### Access Patterns

```typescript
// Find all active services
const activeServices = await prisma.infrastructureService.findMany({
  where: { status: 'ACTIVE' },
  include: { alerts: { where: { status: 'ACTIVE' } } }
});

// Get service health status
const serviceHealth = await prisma.infrastructureService.findUnique({
  where: { name: 'postgres-primary' },
  select: {
    status: true,
    lastHealthCheck: true,
    uptime99: true,
    healthCheckUrl: true
  }
});
```

## 2. Secret

Represents sensitive credentials and configuration stored in secrets manager.

### Schema

```prisma
model Secret {
  id            String   @id @default(cuid())
  key           String   @unique // "DATABASE_URL", "STRIPE_SECRET_KEY"
  description   String?  // Human-readable description
  category      SecretCategory

  // Storage
  provider      String   @default("vercel") // "vercel", "aws-secrets-manager"
  externalId    String?  // ID in external secrets manager

  // Security
  isEncrypted   Boolean  @default(true)
  rotationPolicy String? // "90days", "manual", "never"
  lastRotated   DateTime?
  nextRotation  DateTime?

  // Access control
  environments  String[] // ["production", "staging", "preview"]
  accessedBy    String[] // Service/user IDs that can access

  // Audit
  createdBy     String
  updatedBy     String?
  accessCount   Int      @default(0)
  lastAccessed  DateTime?

  // Relationships
  policies      SecurityPolicy[]

  // Metadata
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  @@index([category])
  @@index([nextRotation])
}

enum SecretCategory {
  DATABASE
  API_KEY
  OAUTH
  ENCRYPTION
  SIGNING
  WEBHOOK
  MONITORING
}
```

### Business Rules

1. Secrets with rotation policy must have nextRotation set
2. Access count increments on each read
3. Secrets cannot be deleted, only marked as inactive
4. Production secrets require separate approval for rotation
5. All secret access must be logged in audit trail

### Access Patterns

```typescript
// Get secrets requiring rotation
const secretsToRotate = await prisma.secret.findMany({
  where: {
    nextRotation: { lte: new Date() },
    isEncrypted: true
  },
  orderBy: { nextRotation: 'asc' }
});

// Track secret access
await prisma.secret.update({
  where: { key: 'DATABASE_URL' },
  data: {
    accessCount: { increment: 1 },
    lastAccessed: new Date()
  }
});
```

## 3. SecurityPolicy

Defines security policies like rate limits, CORS rules, and access controls.

### Schema

```prisma
model SecurityPolicy {
  id            String   @id @default(cuid())
  name          String   @unique // "api-rate-limit", "auth-rate-limit"
  type          PolicyType
  enabled       Boolean  @default(true)

  // Rate limiting
  requestLimit  Int?     // Max requests
  windowSeconds Int?     // Time window in seconds

  // IP filtering
  allowedIPs    String[] // CIDR blocks
  blockedIPs    String[] // CIDR blocks

  // CORS
  allowedOrigins String[]
  allowedMethods String[]
  allowedHeaders String[]

  // Headers
  securityHeaders Json?  // Custom security headers

  // Scope
  appliesTo     String[] // Routes or domains
  environments  String[] // ["production", "staging"]

  // Enforcement
  action        PolicyAction // ALLOW, BLOCK, CHALLENGE, RATE_LIMIT

  // Monitoring
  violationCount Int      @default(0)
  lastViolation  DateTime?

  // Relationships
  secrets       Secret[]
  alerts        MonitoringAlert[]

  // Metadata
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  createdBy     String

  @@index([type, enabled])
  @@index([environments])
}

enum PolicyType {
  RATE_LIMIT
  IP_FILTER
  CORS
  SECURITY_HEADERS
  WAF
  AUTH_POLICY
}

enum PolicyAction {
  ALLOW
  BLOCK
  CHALLENGE
  RATE_LIMIT
  LOG_ONLY
}
```

### Business Rules

1. Policies must have at least one environment specified
2. Rate limit policies require both requestLimit and windowSeconds
3. Violation count triggers alerts at thresholds (100, 1000, 10000)
4. Disabled policies are not enforced but remain in database
5. Policy changes in production require approval

### Access Patterns

```typescript
// Get active rate limit policies for API routes
const rateLimitPolicies = await prisma.securityPolicy.findMany({
  where: {
    type: 'RATE_LIMIT',
    enabled: true,
    environments: { has: 'production' },
    appliesTo: { hasSome: ['/api/*'] }
  }
});

// Record policy violation
await prisma.securityPolicy.update({
  where: { name: 'api-rate-limit' },
  data: {
    violationCount: { increment: 1 },
    lastViolation: new Date()
  }
});
```

## 4. MonitoringAlert

Defines monitoring rules, thresholds, and alert configurations.

### Schema

```prisma
model MonitoringAlert {
  id            String   @id @default(cuid())
  name          String   @unique // "high-error-rate", "slow-response-time"
  description   String
  severity      AlertSeverity
  status        AlertStatus @default(ACTIVE)

  // Alert conditions
  metric        String   // "error_rate", "p95_latency", "cpu_usage"
  threshold     Decimal  @db.Decimal(10, 2)
  operator      AlertOperator // GT, LT, EQ, GTE, LTE
  windowMinutes Int      // Evaluation window

  // Scope
  service       InfrastructureService? @relation(fields: [serviceId], references: [id])
  serviceId     String?
  environment   String   // "production", "staging"
  tags          String[] // Additional filtering

  // Actions
  notifySlack   Boolean  @default(true)
  slackChannel  String?  // "#incidents", "#alerts"
  notifyEmail   Boolean  @default(false)
  emailRecipients String[]
  createIncident Boolean @default(false) // Auto-create incident

  // Suppression
  suppressUntil DateTime?
  suppressionReason String?

  // History
  lastTriggered DateTime?
  triggerCount  Int      @default(0)
  falsePositives Int     @default(0)

  // Relationships
  incidents     Incident[]
  policy        SecurityPolicy? @relation(fields: [policyId], references: [id])
  policyId      String?

  // Metadata
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  createdBy     String

  @@index([status, severity])
  @@index([environment])
  @@index([serviceId])
}

enum AlertSeverity {
  CRITICAL  // Immediate action required
  HIGH      // Action required within 1 hour
  MEDIUM    // Action required within 4 hours
  LOW       // Informational, action within 24 hours
  INFO      // No action required
}

enum AlertStatus {
  ACTIVE
  SUPPRESSED
  DISABLED
  ARCHIVED
}

enum AlertOperator {
  GT   // Greater than
  GTE  // Greater than or equal
  LT   // Less than
  LTE  // Less than or equal
  EQ   // Equal
  NEQ  // Not equal
}
```

### Business Rules

1. CRITICAL alerts must have notifySlack enabled
2. Alerts can be suppressed for max 24 hours
3. High false positive rate (>50%) should trigger review
4. Alerts without serviceId apply globally
5. Archived alerts cannot be reactivated (create new instead)

### Access Patterns

```typescript
// Get all active critical alerts
const criticalAlerts = await prisma.monitoringAlert.findMany({
  where: {
    severity: 'CRITICAL',
    status: 'ACTIVE',
    suppressUntil: { lte: new Date() }
  },
  include: { service: true }
});

// Record alert trigger
await prisma.monitoringAlert.update({
  where: { name: 'high-error-rate' },
  data: {
    lastTriggered: new Date(),
    triggerCount: { increment: 1 }
  }
});
```

## 5. Backup

Tracks database and data backups with restoration procedures.

### Schema

```prisma
model Backup {
  id            String   @id @default(cuid())
  service       InfrastructureService @relation(fields: [serviceId], references: [id])
  serviceId     String

  // Backup details
  type          BackupType
  status        BackupStatus
  size          BigInt   // Bytes
  storageLocation String // S3 path, Neon backup ID
  storageRegion String   // Geographic location

  // Scheduling
  scheduledAt   DateTime?
  startedAt     DateTime?
  completedAt   DateTime?
  duration      Int?     // Seconds

  // Retention
  expiresAt     DateTime
  retentionDays Int
  isArchived    Boolean  @default(false)

  // Integrity
  checksum      String?  // SHA256 hash
  verified      Boolean  @default(false)
  verifiedAt    DateTime?

  // Restoration
  canRestore    Boolean  @default(true)
  lastRestored  DateTime?
  restorationTested Boolean @default(false)
  testResults   Json?    // Test metrics and validation

  // Metadata
  createdAt     DateTime @default(now())
  metadata      Json?    // Provider-specific data

  @@index([serviceId, completedAt])
  @@index([status, expiresAt])
  @@index([type, verified])
}

enum BackupType {
  FULL
  INCREMENTAL
  DIFFERENTIAL
  SNAPSHOT
  CONTINUOUS
}

enum BackupStatus {
  SCHEDULED
  IN_PROGRESS
  COMPLETED
  FAILED
  EXPIRED
  ARCHIVED
}
```

### Business Rules

1. Backups must be verified within 48 hours of creation
2. Production backups must be tested for restoration monthly
3. Expired backups are archived, not deleted
4. Full backups retained for 30 days, monthly archives for 12 months
5. Geographic separation: backups stored in different region than primary

### Access Patterns

```typescript
// Get latest verified backup for service
const latestBackup = await prisma.backup.findFirst({
  where: {
    serviceId: 'postgres-primary-id',
    status: 'COMPLETED',
    verified: true,
    canRestore: true
  },
  orderBy: { completedAt: 'desc' }
});

// Find backups requiring verification
const unverifiedBackups = await prisma.backup.findMany({
  where: {
    status: 'COMPLETED',
    verified: false,
    completedAt: { lte: new Date(Date.now() - 48 * 60 * 60 * 1000) }
  }
});
```

## 6. Deployment

Tracks application deployments with rollback capabilities.

### Schema

```prisma
model Deployment {
  id            String   @id @default(cuid())

  // Deployment identity
  deploymentId  String   @unique // Vercel deployment ID
  url           String   // Deployment URL
  environment   DeploymentEnvironment

  // Source
  gitBranch     String
  gitCommit     String
  gitMessage    String?
  gitAuthor     String

  // Build
  status        DeploymentStatus
  buildStarted  DateTime?
  buildCompleted DateTime?
  buildDuration Int?     // Seconds
  buildLogs     String?  // URL to build logs

  // Deployment
  deployedAt    DateTime?
  deployedBy    String   // User or "github-actions"

  // Infrastructure
  services      InfrastructureService[] @relation
  regions       String[] // Deployment regions

  // Health
  healthCheckPassed Boolean @default(false)
  healthCheckUrl    String?
  healthCheckAt     DateTime?

  // Rollback
  canRollback   Boolean  @default(true)
  rolledBack    Boolean  @default(false)
  rolledBackAt  DateTime?
  rolledBackBy  String?
  previousDeploymentId String?

  // Incidents
  incidents     Incident[]

  // Metrics (from first 24 hours)
  errorRate     Decimal? @db.Decimal(5, 2)
  avgLatencyMs  Int?
  requestCount  BigInt?

  // Metadata
  createdAt     DateTime @default(now())
  metadata      Json?    // Vercel metadata

  @@index([environment, status])
  @@index([gitBranch, deployedAt])
  @@index([status, deployedAt])
}

enum DeploymentEnvironment {
  PRODUCTION
  STAGING
  PREVIEW
  DEVELOPMENT
}

enum DeploymentStatus {
  QUEUED
  BUILDING
  DEPLOYING
  READY
  ERROR
  CANCELED
  ROLLED_BACK
}
```

### Business Rules

1. Production deployments require health check to pass
2. Deployments can be rolled back within 7 days
3. Failed deployments automatically notify team via Slack
4. Preview deployments expire after 30 days
5. Production deployments tagged with git commit for traceability

### Access Patterns

```typescript
// Get current production deployment
const currentDeployment = await prisma.deployment.findFirst({
  where: {
    environment: 'PRODUCTION',
    status: 'READY'
  },
  orderBy: { deployedAt: 'desc' }
});

// Find deployments that can be rolled back
const rollbackCandidates = await prisma.deployment.findMany({
  where: {
    environment: 'PRODUCTION',
    canRollback: true,
    rolledBack: false,
    deployedAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
  },
  orderBy: { deployedAt: 'desc' }
});
```

## 7. FeatureFlag

Manages feature flags stored in Vercel Edge Config.

### Schema

```prisma
model FeatureFlag {
  id            String   @id @default(cuid())
  key           String   @unique // "enableCheckout", "maintenanceMode"
  name          String   // Human-readable name
  description   String

  // Value
  type          FlagType
  value         Json     // Boolean, string, number, or JSON object
  defaultValue  Json     // Fallback if Edge Config fails

  // Rollout
  enabled       Boolean  @default(false)
  rolloutPercent Int     @default(0) // 0-100
  rolloutStrategy RolloutStrategy @default(ALL_OR_NOTHING)

  // Targeting
  environments  String[] // ["production", "staging"]
  userSegments  String[] // User groups

  // Edge Config sync
  edgeConfigId  String?  // Vercel Edge Config ID
  lastSyncedAt  DateTime?
  syncStatus    SyncStatus @default(PENDING)

  // Lifecycle
  temporary     Boolean  @default(false) // Should be removed after rollout
  expiresAt     DateTime?

  // Audit
  createdBy     String
  updatedBy     String?
  lastModified  DateTime @default(now())
  changeCount   Int      @default(0)

  // Metadata
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  tags          String[] // Categorization

  @@index([enabled, environments])
  @@index([temporary, expiresAt])
}

enum FlagType {
  BOOLEAN
  STRING
  NUMBER
  JSON
  PERCENTAGE
}

enum RolloutStrategy {
  ALL_OR_NOTHING  // All users or none
  PERCENTAGE      // Gradual rollout by percentage
  USER_SEGMENT    // Specific user groups
  CANARY          // Small group first, then expand
}

enum SyncStatus {
  PENDING
  SYNCED
  FAILED
  OUT_OF_SYNC
}
```

### Business Rules

1. Production flags must be synced to Edge Config before enabled
2. Temporary flags expire after 90 days by default
3. Percentage rollouts must be 0, 10, 25, 50, 75, or 100
4. Flag changes require approval in production
5. Expired flags are automatically disabled

### Access Patterns

```typescript
// Get all production feature flags
const productionFlags = await prisma.featureFlag.findMany({
  where: {
    environments: { has: 'production' },
    syncStatus: 'SYNCED'
  },
  select: {
    key: true,
    value: true,
    enabled: true,
    rolloutPercent: true
  }
});

// Find flags needing sync
const unsyncedFlags = await prisma.featureFlag.findMany({
  where: {
    syncStatus: { in: ['PENDING', 'OUT_OF_SYNC'] },
    enabled: true
  }
});
```

## 8. Incident

Tracks production incidents with severity levels and resolution.

### Schema

```prisma
model Incident {
  id            String   @id @default(cuid())

  // Identity
  title         String
  description   String
  type          IncidentType
  severity      IncidentSeverity
  status        IncidentStatus @default(OPEN)

  // Detection
  detectedAt    DateTime @default(now())
  detectedBy    String   // "automated", "user", "monitoring"
  source        String?  // "sentry", "uptime-monitor", "user-report"

  // Impact
  affectedUsers Int?
  affectedRegions String[]
  revenue Impact Decimal? @db.Decimal(10, 2) // Lost revenue

  // Relationships
  deployment    Deployment? @relation(fields: [deploymentId], references: [id])
  deploymentId  String?
  alerts        MonitoringAlert[]
  runbook       RunbookEntry? @relation(fields: [runbookId], references: [id])
  runbookId     String?

  // Resolution
  acknowledgedAt DateTime?
  acknowledgedBy String?
  resolvedAt    DateTime?
  resolvedBy    String?
  resolution    String?  // Description of fix
  rootCause     String?  // RCA findings

  // Communication
  slackThreadUrl String?
  statusPageIncidentId String?
  postmortemUrl String?

  // Follow-up
  actionItems   Json?    // Array of action items
  preventionSteps Json?  // Steps to prevent recurrence

  // Metadata
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  metadata      Json?

  @@index([status, severity])
  @@index([detectedAt, resolvedAt])
  @@index([type, severity])
}

enum IncidentType {
  SERVICE_OUTAGE
  DEGRADED_PERFORMANCE
  DATA_ISSUE
  SECURITY_BREACH
  DEPLOYMENT_FAILURE
  EXTERNAL_DEPENDENCY
  INFRASTRUCTURE
  APPLICATION_ERROR
}

enum IncidentSeverity {
  SEV1  // Critical - Full outage, immediate response
  SEV2  // High - Major features down, < 1 hour response
  SEV3  // Medium - Minor issues, < 4 hours response
  SEV4  // Low - Cosmetic issues, < 24 hours response
}

enum IncidentStatus {
  OPEN
  ACKNOWLEDGED
  INVESTIGATING
  IDENTIFIED
  MONITORING
  RESOLVED
  CLOSED
}
```

### Business Rules

1. SEV1 incidents must be acknowledged within 15 minutes
2. All incidents require postmortem if duration > 1 hour
3. Incident status auto-progresses with timestamps
4. Resolution requires rootCause for SEV1 and SEV2
5. Closed incidents cannot be reopened (create new incident instead)

### Access Patterns

```typescript
// Get active high-severity incidents
const activeIncidents = await prisma.incident.findMany({
  where: {
    status: { in: ['OPEN', 'ACKNOWLEDGED', 'INVESTIGATING'] },
    severity: { in: ['SEV1', 'SEV2'] }
  },
  include: {
    deployment: true,
    alerts: true,
    runbook: true
  },
  orderBy: { detectedAt: 'asc' }
});

// Calculate MTTR (Mean Time To Resolution)
const resolvedIncidents = await prisma.incident.findMany({
  where: {
    status: 'RESOLVED',
    detectedAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
  },
  select: {
    detectedAt: true,
    resolvedAt: true
  }
});
```

## 9. RunbookEntry

Operational procedures for handling incidents and routine tasks.

### Schema

```prisma
model RunbookEntry {
  id            String   @id @default(cuid())

  // Identity
  title         String   @unique
  slug          String   @unique
  description   String
  category      RunbookCategory

  // Triggers
  incidentTypes IncidentType[]
  alertNames    String[] // Alert names that trigger this runbook
  tags          String[] // Searchable tags

  // Procedure
  steps         Json     // Array of RunbookStep objects
  prerequisites String?
  estimatedTime Int?     // Minutes

  // Context
  severity      IncidentSeverity?
  automatable   Boolean  @default(false)
  requiresApproval Boolean @default(false)

  // Escalation
  escalationPath Json?   // Array of escalation contacts
  onCallRotation String? // PagerDuty/OpsGenie rotation

  // Rollback
  hasRollback   Boolean  @default(false)
  rollbackSteps Json?    // Array of rollback steps

  // Usage tracking
  executionCount Int     @default(0)
  lastExecuted  DateTime?
  avgExecutionTime Int?  // Minutes
  successRate   Decimal? @db.Decimal(5, 2)

  // Relationships
  incidents     Incident[]

  // Metadata
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  createdBy     String
  updatedBy     String?
  version       Int      @default(1)

  @@index([category])
  @@index([incidentTypes])
}

enum RunbookCategory {
  INCIDENT_RESPONSE
  DEPLOYMENT
  BACKUP_RESTORE
  SECURITY
  MONITORING
  INFRASTRUCTURE
  MAINTENANCE
  DISASTER_RECOVERY
}

// RunbookStep structure (stored in JSON)
interface RunbookStep {
  order: number;
  title: string;
  description: string;
  command?: string;
  expectedOutcome: string;
  troubleshooting?: string;
  requiresVerification: boolean;
}
```

### Business Rules

1. Runbooks must have at least one step
2. Steps must have sequential order numbers
3. SEV1 runbooks require escalation path
4. Execution tracking updates success rate automatically
5. Runbooks versioned on each update (immutable history)

### Access Patterns

```typescript
// Find runbook for incident type
const runbook = await prisma.runbookEntry.findFirst({
  where: {
    incidentTypes: { has: 'SERVICE_OUTAGE' },
    category: 'INCIDENT_RESPONSE'
  },
  orderBy: { executionCount: 'desc' } // Most used first
});

// Track runbook execution
await prisma.runbookEntry.update({
  where: { id: runbookId },
  data: {
    executionCount: { increment: 1 },
    lastExecuted: new Date(),
    avgExecutionTime: calculatedAvg
  }
});
```

## Access Control

All operational entities follow these access control rules:

### Roles
- **Admin**: Full access to all entities
- **DevOps Engineer**: Read/write access to services, deployments, backups
- **Security Engineer**: Full access to security policies, secrets
- **Developer**: Read access to deployments, feature flags, runbooks
- **Support**: Read access to incidents, runbooks
- **Monitoring System**: Write access to alerts, incidents (automated)

### Environment Restrictions
- **Production**: Requires approval for secrets, policies, deployments
- **Staging**: Standard review process
- **Preview**: Automatic for developers

## Audit Trail

All write operations on these entities must log:
- User ID or system service
- Action (CREATE, UPDATE, DELETE)
- Timestamp
- Changed fields (before/after values)
- IP address
- Request ID for tracing

## Data Retention

- **InfrastructureService**: Indefinite (soft delete only)
- **Secret**: Indefinite (versioned history)
- **SecurityPolicy**: 2 years after disabled
- **MonitoringAlert**: 1 year after archived
- **Backup**: Per retention policy (30 days to 12 months)
- **Deployment**: 90 days (production), 30 days (preview)
- **FeatureFlag**: 90 days after deletion
- **Incident**: Indefinite (historical record)
- **RunbookEntry**: Indefinite (versioned)

## Backup and Recovery

These operational entities are critical and require:
- Daily automated backups
- 30-day retention
- Geographic replication
- Monthly restoration testing
- 4-hour RTO (Recovery Time Objective)
- 1-hour RPO (Recovery Point Objective)
