<!--
SYNC IMPACT REPORT
==================
Version change: 1.0.0 → 2.0.0
Rationale: MAJOR version bump - added production deployment principles, infrastructure requirements, and operational readiness sections that represent backward-incompatible governance changes requiring new deployment architecture

Modified principles:
  - Security & Trust Architecture → Enhanced with production security requirements (secrets management, audit logging, compliance)
  - Technology Standards → Updated stack requirements to reflect actual project tech (Next.js 15, SQLite dev/PostgreSQL prod, Prisma)

Added sections:
  - Production Deployment & Infrastructure (NEW Principle IX)
  - Operational Excellence & Monitoring (NEW Principle X)
  - Data Management & Migrations (NEW Principle XI)
  - Pre-Production Readiness Checklist (NEW section in Governance)

Removed sections:
  - None

Templates requiring updates:
  - ✅ .specify/templates/spec-template.md (no changes needed - deployment is plan-level concern)
  - ⚠ .specify/templates/plan-template.md (add deployment architecture section)
  - ⚠ .specify/templates/tasks-template.md (add infrastructure/deployment task category)

Follow-up TODOs:
  - Create deployment documentation (deployment.md) with step-by-step production deployment guide
  - Create infrastructure-as-code templates (Terraform/Pulumi) for automated provisioning
  - Document production secrets management workflow
  - Create production monitoring dashboard templates
-->

# GarmentLoop E-Commerce Constitution

## Core Principles

### I. Customer-First Experience

Every feature MUST prioritize the end customer's shopping journey. Design decisions are validated against:
- **Conversion Impact**: Does this reduce friction in the purchase funnel?
- **Discovery Enhancement**: Does this help customers find relevant products faster?
- **Trust Building**: Does this increase customer confidence in quality, fit, and delivery?

Non-negotiables:
- Product pages load within 2 seconds on 3G connections
- Size guides MUST include measurement references and fit predictions
- Returns/exchange policy visible within 2 clicks from any page
- Real customer reviews with verified purchase badges

### II. Mobile-First & Performance Excellence

All interfaces MUST be designed mobile-first, then scaled up. Performance budgets are non-negotiable:
- **Core Web Vitals**: LCP < 2.5s, FID < 100ms, CLS < 0.1
- **Bundle Size**: Initial JS bundle < 150KB gzipped
- **Image Optimization**: WebP/AVIF with responsive srcsets, lazy loading below fold
- **Offline Capability**: Service worker for catalog browsing, cart persistence

Testing requirements:
- Every PR must pass Lighthouse score ≥ 90 (Performance, Accessibility, Best Practices)
- Real device testing on low-end Android devices mandatory for checkout flows

### III. AI-Powered Personalization

Leverage machine learning for intelligent commerce experiences:
- **Visual Search**: Customers can upload images to find similar products
- **Size Prediction**: ML-based fit recommendations using purchase history and returns data
- **Smart Recommendations**: Collaborative filtering + content-based hybrid approach
- **Dynamic Pricing**: Demand-based pricing with fairness constraints (no price discrimination)
- **Inventory Forecasting**: Predictive models for stock optimization

Data ethics requirements:
- All personalization MUST have opt-out capability
- Recommendation logic MUST be explainable to customers
- No dark patterns or manipulative urgency tactics

### IV. Inventory & Supply Chain Intelligence

Real-time inventory visibility across all channels:
- **Single Source of Truth**: Centralized inventory management system
- **Stock Sync**: Maximum 5-minute delay between warehouse and storefront
- **Low Stock Alerts**: Automated notifications at configurable thresholds
- **Pre-order System**: Enable selling before stock arrival with clear ETAs
- **Multi-warehouse Logic**: Intelligent fulfillment routing for cost/speed optimization

Integration requirements:
- Webhook-based inventory updates from all fulfillment partners
- Dead stock identification and automated markdown suggestions
- Size/color matrix management with variant-level tracking

### V. Security & Trust Architecture

Zero-compromise security posture for customer data and transactions:
- **PCI-DSS Compliance**: Level 1 compliance for payment processing (when applicable)
- **Data Encryption**: AES-256 at rest, TLS 1.3 in transit
- **Authentication**: Passwordless options (magic links, social auth) with secure session management
- **Fraud Detection**: Real-time transaction scoring with ML models (future enhancement)
- **Privacy-First**: GDPR/CCPA compliant, minimal data collection

Security practices:
- No plaintext secrets in code; MUST use environment variables with secrets management service in production
- Regular dependency audits with automated CVE scanning (npm audit, Snyk, or Dependabot)
- Rate limiting on all public endpoints (implemented via API middleware)
- CSRF, XSS, SQL injection protection on all forms (framework-level + validation)
- Security headers configured in Next.js (CSP, X-Frame-Options, HSTS)
- Audit logging for all sensitive operations (auth, payments, admin actions)

Production secrets management:
- Development: `.env.local` (not committed)
- Production: Platform secrets manager (Vercel Environment Variables, AWS Secrets Manager, or HashiCorp Vault)
- Rotation: Critical secrets (API keys, DB passwords) MUST support rotation without downtime

### VI. Omnichannel Commerce

Seamless experience across all touchpoints:
- **Buy Online, Pick Up In-Store (BOPIS)**: Real-time store inventory visibility (future phase)
- **Endless Aisle**: In-store kiosks to order out-of-stock items (future phase)
- **Unified Cart**: Cart syncs across web and future mobile app
- **Consistent Pricing**: Same promotions across all channels
- **Order Anywhere, Return Anywhere**: Flexible fulfillment and returns

Channel requirements:
- Single customer identity across all touchpoints
- Real-time order status updates via SMS/email
- Store associate app for clienteling and inventory lookup (future phase)

### VII. Sustainability & Ethical Commerce

Commitment to responsible fashion commerce:
- **Carbon Footprint Tracking**: Display shipping carbon impact (future enhancement)
- **Sustainable Filters**: Enable filtering by eco-friendly materials, certifications
- **Circular Fashion**: Support resale, recycling, and repair programs (future phase)
- **Supply Chain Transparency**: Visibility into manufacturing origins
- **Minimal Packaging**: Optimize packaging size, recyclable materials

Implementation requirements:
- Partner sustainability certifications displayed on product pages
- Donation/recycling options at checkout (future phase)
- Impact dashboard for customers showing their sustainable choices (future phase)

### VIII. Technology Standards

#### Stack Requirements

**Frontend:**
- Next.js 15+ with App Router for SSR/SSG capabilities
- TypeScript strict mode enabled (no `any` types without justification)
- Tailwind CSS 4+ for utility-first styling
- React Server Components for optimal performance
- Zustand for client state management (cart, UI state)

**Backend:**
- Node.js 20+ runtime
- Prisma ORM for type-safe database access
- SQLite for local development, PostgreSQL 15+ for production
- Redis for caching and session management (production)
- Next.js API Routes + Route Handlers for backend logic

**Infrastructure:**
- Production deployment on Vercel (recommended) or self-hosted with Docker
- CDN for static assets (Vercel Edge Network or Cloudinary)
- Database hosting: Vercel Postgres, Supabase, or managed PostgreSQL (AWS RDS, DigitalOcean)
- Redis hosting: Upstash Redis (recommended) or self-hosted Redis 7+

#### API Design

- RESTful endpoints for CRUD operations (Next.js API routes under `/api/v1/`)
- Versioned APIs (v1, v2) with deprecation policy
- OpenAPI/Swagger documentation mandatory for public APIs
- Rate limiting: 100 req/min anonymous, 1000 req/min authenticated
- Consistent error response format with error codes

#### Testing Requirements

- Unit test coverage ≥ 70% for business logic (lib/, stores/)
- Integration tests for all payment flows
- E2E tests for critical user journeys (browse → cart → checkout)
- Visual regression testing for UI components (Playwright screenshots)
- Load testing: handle 3x normal traffic without degradation

### IX. Production Deployment & Infrastructure

#### Deployment Architecture

**Environment Strategy:**
- **Development**: Local SQLite, no external services required
- **Staging**: Production-like environment with separate database, Redis, and API keys
- **Production**: Fully scaled infrastructure with monitoring and backups

**Required Production Services:**
- Database: PostgreSQL with automated backups (daily minimum, 30-day retention)
- Cache: Redis for sessions and performance caching
- Email: Transactional email service (Resend recommended, Mailgun/SendGrid acceptable)
- Image CDN: Cloudinary or equivalent for product images
- Secrets Management: Platform-native (Vercel) or dedicated service (AWS Secrets Manager)
- Monitoring: Application monitoring (Sentry/Vercel Analytics) + uptime monitoring

**Deployment Process:**
- Zero-downtime deployments via platform (Vercel) or blue-green strategy (self-hosted)
- Database migrations run separately from app deploys (before deployment)
- Feature flags for gradual rollouts of major features
- Automated rollback on critical error rate spike (>5% error rate)

#### Infrastructure as Code

For self-hosted deployments:
- Infrastructure definitions in version control (Terraform, Pulumi, or Docker Compose)
- Automated provisioning and configuration management
- Environment parity between staging and production

#### Disaster Recovery

- **Database Backups**: Automated daily backups with point-in-time recovery capability
- **RTO (Recovery Time Objective)**: < 4 hours for full service restoration
- **RPO (Recovery Point Objective)**: < 1 hour of data loss maximum
- **Backup Testing**: Quarterly restore drills to validate backup integrity

### X. Operational Excellence & Monitoring

#### Observability

**Application Monitoring:**
- Error tracking with stack traces (Sentry or equivalent)
- Performance monitoring (Core Web Vitals, API latency)
- User session replay for debugging (optional, privacy-compliant)
- Custom business metrics (conversion rate, cart abandonment)

**Infrastructure Monitoring:**
- Uptime monitoring (external ping service)
- Database performance metrics (query latency, connection pool utilization)
- Redis cache hit rate
- CDN hit rate and bandwidth usage

**Alerting Thresholds:**
- Critical: Error rate > 5%, API latency p95 > 1000ms, uptime < 99%
- Warning: Error rate > 1%, API latency p95 > 500ms, disk usage > 80%

#### Logging

- Structured logging in JSON format
- Log levels: ERROR, WARN, INFO, DEBUG
- Log retention: 30 days (minimum), 90 days (recommended)
- Searchable logs with correlation IDs for request tracing

#### Performance Budgets

- Time to First Byte (TTFB): < 200ms
- First Contentful Paint (FCP): < 1.5s
- Largest Contentful Paint (LCP): < 2.5s
- Cumulative Layout Shift (CLS): < 0.1
- First Input Delay (FID): < 100ms

### XI. Data Management & Migrations

#### Database Migrations

- All schema changes MUST use Prisma migrations
- Migrations MUST be backwards-compatible for zero-downtime deploys
- Migrations MUST include rollback plan in PR description
- Data migrations (transformations) run separately from schema migrations

**Migration Strategy:**
1. Deploy backwards-compatible schema change
2. Deploy application code that works with old and new schema
3. Run data migration
4. Deploy application code that only uses new schema
5. Remove old schema (separate deployment)

#### Data Retention

- **Customer Data**: Retained per GDPR requirements (deleted on request within 30 days)
- **Order History**: Retained for 7 years (financial compliance)
- **Analytics Data**: Anonymized after 2 years
- **Logs**: Retained for 30-90 days (configurable)

#### Backup and Recovery

- Automated daily database backups to separate storage
- Transaction log backups every 15 minutes (for point-in-time recovery)
- Quarterly backup restore testing
- Encrypted backups with separate encryption keys

## Development Workflow

### Code Quality Gates

All PRs MUST pass:
1. TypeScript compilation with zero errors (`pnpm typecheck`)
2. ESLint with zero errors, zero warnings (`pnpm lint`)
3. Prettier formatting check (`pnpm format:check`)
4. Unit tests passing with coverage thresholds (`pnpm test`)
5. Build succeeds (`pnpm build`)
6. Security scan (npm audit or Dependabot)

### Branch Strategy

- `main` (or `001-garmentloop-ecommerce`): Production-ready, protected
- `staging`: Pre-production testing (optional)
- `feature/*`: New features (e.g., `feature/chatbot-integration`)
- `fix/*`: Bug fixes (e.g., `fix/cart-quantity-validation`)
- `hotfix/*`: Emergency production fixes

### Review Requirements

- Minimum 1 approval for feature branches
- 2 approvals for changes to: payments, auth, database schema, infrastructure
- Automated deploy previews for all PRs (Vercel or equivalent)
- Mandatory accessibility review for UI changes (WCAG 2.1 AA compliance)

### Deployment

- Production deployments via main branch only
- Staging deployments automatic on merge to staging branch
- Feature flags for gradual rollouts of risky features
- Automated rollback on critical error rate spike
- Database migrations run before deployment in maintenance window (or backwards-compatible)

## Governance

### Pre-Production Readiness Checklist

Before deploying to production, ALL items MUST be completed:

**Infrastructure:**
- [ ] Production database provisioned with automated backups
- [ ] Redis cache provisioned (Upstash or equivalent)
- [ ] CDN configured for images and static assets
- [ ] SSL/TLS certificates configured (HTTPS enforced)
- [ ] Custom domain configured and DNS propagated

**Security:**
- [ ] All secrets stored in platform secrets manager (no `.env` in production)
- [ ] Security headers configured (CSP, HSTS, X-Frame-Options)
- [ ] Rate limiting enabled on API routes
- [ ] CSRF protection enabled on forms
- [ ] Dependency security scan passing (no critical/high vulnerabilities)

**Monitoring:**
- [ ] Error tracking configured (Sentry or equivalent)
- [ ] Uptime monitoring configured
- [ ] Performance monitoring configured (Core Web Vitals)
- [ ] Alert notifications configured (email/Slack/PagerDuty)

**Data:**
- [ ] Database migrations tested in staging environment
- [ ] Backup restore tested successfully
- [ ] Data retention policies documented
- [ ] GDPR compliance verified (privacy policy, data deletion)

**Testing:**
- [ ] E2E tests passing for critical flows (checkout, login, admin)
- [ ] Load testing completed (can handle expected traffic + 2x headroom)
- [ ] Payment gateway tested in sandbox mode
- [ ] Email delivery tested (order confirmations, password resets)

**Documentation:**
- [ ] Production runbook created (common tasks, troubleshooting)
- [ ] Incident response plan documented
- [ ] On-call rotation defined (if applicable)
- [ ] Deployment rollback procedure documented

### Constitution Authority

This constitution supersedes all other development practices. Amendments require:
1. Written proposal with rationale
2. Impact analysis on existing features and infrastructure
3. Team review and approval
4. Version increment per semantic versioning rules:
   - **MAJOR**: Backward-incompatible governance changes (e.g., new deployment requirements)
   - **MINOR**: New principle/section added (e.g., new technology standard)
   - **PATCH**: Clarifications, wording improvements, non-semantic refinements
5. Migration plan for breaking changes

### Compliance Verification

- All PRs must verify alignment with constitution principles (checklist in PR template)
- Quarterly architecture reviews against constitution
- Annual constitution review for relevance and updates

### Exception Process

Temporary exceptions allowed with:
- Written justification and risk assessment
- Compensating controls documented
- Remediation timeline (max 30 days for non-security, 7 days for security)
- Leadership/team approval
- Tracked in issues with `constitution-exception` label

**Version**: 2.0.0 | **Ratified**: 2025-12-21 | **Last Amended**: 2025-12-23
