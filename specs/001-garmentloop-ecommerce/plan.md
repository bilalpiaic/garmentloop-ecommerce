# Implementation Plan: GarmentLoop E-Commerce Platform

**Branch**: `001-garmentloop-ecommerce` | **Date**: 2025-12-21 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-garmentloop-ecommerce/spec.md`

## Summary

GarmentLoop is a full-featured fashion e-commerce platform targeting the Pakistan market (PKR currency, local payment gateways, domestic shipping). The platform includes product catalog with size charts, customer accounts, shopping cart with checkout, admin portal, animated promotional banners, dynamic pricing, and an AI-powered customer support chatbot using Gemini LLM with agentic workflow capabilities and WhatsApp Business escalation.

## Technical Context

**Language/Version**: TypeScript 5.3+ (strict mode)
**Primary Dependencies**: Next.js 15+, Prisma ORM, NextAuth.js, Google Generative AI SDK (Gemini), Tailwind CSS, Zustand
**Storage**: PostgreSQL 15+ (primary), Redis 7+ (caching/sessions)
**Testing**: Vitest (unit), Playwright (E2E), Testing Library (components)
**Target Platform**: Web (responsive), Node.js 20+ runtime, Vercel/Docker deployment
**Project Type**: Web application (Next.js full-stack with App Router)
**Performance Goals**: LCP < 2.5s, FID < 100ms, CLS < 0.1, 1000 concurrent users
**Constraints**: Initial JS bundle < 150KB gzipped, page load < 2s on 3G, 99.9% uptime
**Scale/Scope**: ~50 screens, 11 core entities, 50+ API endpoints, Pakistan-first with international extensibility

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Requirement | Status | Implementation |
|-----------|-------------|--------|----------------|
| **I. Customer-First** | Product pages < 2s on 3G | ✅ PASS | Next.js SSR/SSG, image optimization, CDN |
| **I. Customer-First** | Size guides with measurements | ✅ PASS | FR-006/007 covers this requirement |
| **I. Customer-First** | Returns policy visible | ✅ PASS | Footer + account section |
| **I. Customer-First** | Verified reviews | ✅ PASS | FR-046 verified purchaser badges |
| **II. Mobile-First** | Core Web Vitals targets | ✅ PASS | Performance budgets in constraints |
| **II. Mobile-First** | Bundle < 150KB | ✅ PASS | Code splitting, tree shaking |
| **II. Mobile-First** | Service worker | ✅ PASS | PWA for cart persistence |
| **II. Mobile-First** | Lighthouse ≥ 90 | ✅ PASS | CI gate requirement |
| **III. AI Personalization** | Opt-out capability | ✅ PASS | Privacy settings in account |
| **III. AI Personalization** | No dark patterns | ✅ PASS | Ethical UX guidelines |
| **IV. Inventory** | Stock sync < 5 min | ✅ PASS | Real-time inventory via webhooks |
| **IV. Inventory** | Low stock alerts | ✅ PASS | FR-036 admin dashboard |
| **V. Security** | Data encryption | ✅ PASS | TLS 1.3, AES-256 at rest |
| **V. Security** | No plaintext secrets | ✅ PASS | Environment variables, secrets manager |
| **V. Security** | Rate limiting | ✅ PASS | API middleware |
| **V. Security** | CSRF/XSS protection | ✅ PASS | Next.js built-in + sanitization |
| **VI. Omnichannel** | Unified cart | ✅ PASS | Session-based cart sync |
| **VII. Sustainability** | N/A for MVP | ⏭️ DEFER | Phase 2 feature |

**Gate Result**: ✅ PASSED - All mandatory requirements met or deferred with justification.

## Project Structure

### Documentation (this feature)

```text
specs/001-garmentloop-ecommerce/
├── plan.md              # This file
├── research.md          # Phase 0: Technology decisions
├── data-model.md        # Phase 1: Entity schemas
├── quickstart.md        # Phase 1: Setup instructions
├── contracts/           # Phase 1: API specifications
│   ├── api-products.yaml
│   ├── api-auth.yaml
│   ├── api-orders.yaml
│   ├── api-admin.yaml
│   └── api-chatbot.yaml
└── tasks.md             # Phase 2: Implementation tasks
```

### Source Code (repository root)

```text
src/
├── app/                      # Next.js App Router
│   ├── (storefront)/         # Customer-facing routes
│   │   ├── page.tsx          # Homepage with banners
│   │   ├── products/         # Product listing & detail
│   │   ├── cart/             # Shopping cart
│   │   ├── checkout/         # Checkout flow
│   │   └── account/          # Customer dashboard
│   ├── (admin)/              # Admin portal routes
│   │   ├── dashboard/        # Admin dashboard
│   │   ├── products/         # Product management
│   │   ├── orders/           # Order management
│   │   ├── banners/          # Banner management
│   │   └── settings/         # Store settings
│   ├── api/                  # API routes
│   │   ├── products/
│   │   ├── auth/
│   │   ├── orders/
│   │   ├── cart/
│   │   ├── payments/
│   │   ├── chatbot/
│   │   └── admin/
│   └── layout.tsx
├── components/
│   ├── ui/                   # Shared UI components
│   ├── storefront/           # Customer UI components
│   ├── admin/                # Admin UI components
│   └── chatbot/              # Chatbot widget
├── lib/
│   ├── db/                   # Prisma client & utilities
│   ├── auth/                 # Authentication helpers
│   ├── payments/             # Payment gateway integrations
│   │   ├── jazzcash.ts
│   │   ├── easypaisa.ts
│   │   └── cod.ts
│   ├── shipping/             # Shipping provider integrations
│   │   ├── tcs.ts
│   │   └── leopards.ts
│   ├── chatbot/              # Gemini LLM integration
│   │   ├── agent.ts          # Agentic workflow
│   │   ├── tools.ts          # Tool definitions
│   │   └── whatsapp.ts       # Escalation handler
│   └── utils/
├── hooks/                    # React hooks
├── stores/                   # Zustand state stores
├── types/                    # TypeScript type definitions
└── styles/                   # Global styles

prisma/
├── schema.prisma             # Database schema
└── migrations/               # Migration files

tests/
├── unit/                     # Unit tests
├── integration/              # Integration tests
└── e2e/                      # Playwright E2E tests

public/
├── images/
└── icons/
```

**Structure Decision**: Next.js 15 App Router with route groups for storefront `(storefront)` and admin `(admin)`. API routes colocated in `app/api/`. Shared logic in `lib/`, reusable components in `components/`, state management via Zustand stores.

## Complexity Tracking

| Aspect | Decision | Justification |
|--------|----------|---------------|
| Monorepo vs Single | Single Next.js app | Admin and storefront share auth, models, and components; splitting increases complexity without benefit |
| ORM Choice | Prisma | Type-safe queries, excellent DX, migration support, PostgreSQL compatibility |
| State Management | Zustand | Lightweight, TypeScript-first, sufficient for cart/UI state |
| Payment Integration | Custom adapters | Pakistan gateways (JazzCash, EasyPaisa) lack standard SDKs; abstraction layer needed |
| Chatbot Architecture | Agentic with tools | Gemini function calling enables order lookup, size recommendations as discrete tools |

## Integration Points

### External Services

| Service | Purpose | Failure Mode |
|---------|---------|--------------|
| **Gemini API** | Chatbot LLM | Graceful degradation to FAQ + WhatsApp |
| **JazzCash** | Mobile payments | Show alternative payment methods |
| **EasyPaisa** | Mobile payments | Show alternative payment methods |
| **TCS Courier** | Shipping/tracking | Manual tracking link fallback |
| **Leopards Courier** | Shipping/tracking | Manual tracking link fallback |
| **WhatsApp Business** | Support escalation | Email fallback |
| **Google OAuth** | Social login | Email/password fallback |
| **Apple OAuth** | Social login | Email/password fallback |
| **SendGrid/Resend** | Transactional email | Queue and retry |

### Webhooks (Inbound)

- Payment confirmation callbacks (JazzCash, EasyPaisa)
- Shipping status updates (TCS, Leopards)

### Webhooks (Outbound)

- Order status change notifications
- Low stock alerts to admin

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Pakistan payment gateway documentation | High | Early spike on JazzCash/EasyPaisa integration; prepare COD as fallback |
| Gemini API rate limits | Medium | Implement caching, fallback responses, queue for non-urgent queries |
| Image upload performance | Medium | Client-side compression, progressive upload, CDN storage |
| COD fraud | Medium | Phone verification, order limits for new customers |
| Multi-currency accuracy | Low | Use reliable forex API, cache rates, display disclaimer |

## Performance Budget

| Metric | Target | Measurement |
|--------|--------|-------------|
| LCP | < 2.5s | Lighthouse CI |
| FID | < 100ms | Lighthouse CI |
| CLS | < 0.1 | Lighthouse CI |
| Initial JS | < 150KB gzip | Bundle analyzer |
| Time to Interactive | < 3.5s | Lighthouse CI |
| API p95 latency | < 200ms | APM monitoring |
| Database queries | < 50ms p95 | Query logging |

## Security Considerations

- **Authentication**: NextAuth.js with JWT sessions, secure httpOnly cookies
- **Authorization**: Role-based access control (Customer, Product Manager, Order Manager, Super Admin)
- **Data Protection**: PII encryption at rest, TLS 1.3 in transit
- **Input Validation**: Zod schemas on all API endpoints
- **Rate Limiting**: 100 req/min anonymous, 1000 req/min authenticated
- **CSRF**: Next.js built-in protection + SameSite cookies
- **SQL Injection**: Prisma parameterized queries (no raw SQL)
- **XSS**: React auto-escaping + DOMPurify for user content
- **Secrets**: Environment variables, no hardcoded credentials

## Deployment Strategy

- **Platform**: Vercel (primary) or Docker/Kubernetes
- **Database**: Managed PostgreSQL (Neon, Supabase, or AWS RDS)
- **Cache**: Upstash Redis (serverless) or managed Redis
- **CDN**: Vercel Edge Network or Cloudflare
- **Monitoring**: Vercel Analytics + Sentry for errors
- **CI/CD**: GitHub Actions with Lighthouse CI gate
