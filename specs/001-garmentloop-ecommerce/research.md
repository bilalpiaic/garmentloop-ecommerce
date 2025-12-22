# Research: GarmentLoop E-Commerce Platform

**Date**: 2025-12-21
**Branch**: `001-garmentloop-ecommerce`

## Technology Decisions

### 1. Frontend Framework

**Decision**: Next.js 15 with App Router

**Rationale**:
- Server-side rendering (SSR) critical for SEO on product pages
- Static generation (SSG) for category pages improves performance
- React Server Components reduce client bundle size (constitution requirement: < 150KB)
- Built-in image optimization meets Core Web Vitals targets
- Vercel deployment with edge caching for Pakistan region

**Alternatives Considered**:
| Option | Pros | Cons | Rejected Because |
|--------|------|------|------------------|
| Remix | Great data loading | Smaller ecosystem | Less mature, fewer Pakistan deployment options |
| Nuxt (Vue) | Good SSR | Different paradigm | Team expertise in React, larger component ecosystem |
| SvelteKit | Excellent performance | Smaller community | Hiring/maintenance concerns, fewer e-commerce libraries |

### 2. Database

**Decision**: PostgreSQL 15+ with Prisma ORM

**Rationale**:
- ACID compliance essential for order/payment transactions
- JSON columns for flexible product attributes and size charts
- Full-text search capabilities for product search (with pg_trgm)
- Prisma provides type-safe queries, migrations, and excellent DX
- Managed options (Neon, Supabase) available in regions closer to Pakistan

**Alternatives Considered**:
| Option | Pros | Cons | Rejected Because |
|--------|------|------|------------------|
| MySQL | Familiar, fast | Less JSON support | PostgreSQL better for complex queries, JSON handling |
| MongoDB | Flexible schema | Transaction complexity | E-commerce needs ACID; joins for order line items |
| PlanetScale | Serverless MySQL | Limited JSON, no FK | Foreign keys essential for data integrity |

### 3. Authentication

**Decision**: NextAuth.js v5 with credentials + OAuth providers

**Rationale**:
- Native Next.js integration with App Router
- Supports email/password, Google, and Apple OAuth
- JWT sessions with secure httpOnly cookies
- Role-based access control via session callback
- Edge-compatible for middleware auth checks

**Implementation Notes**:
- Password hashing: bcrypt with cost factor 12
- Session strategy: JWT (stateless, scalable)
- 2FA for admin: TOTP via authenticator app

### 4. Payment Gateways (Pakistan)

**Decision**: Custom adapter pattern with JazzCash, EasyPaisa, COD primary; card payments secondary

**Rationale**:
- Mobile wallets dominate Pakistan e-commerce (60%+ of transactions)
- COD essential for customer trust (40%+ of orders)
- No standardized SDK; custom HTTP integration required

**Integration Approach**:
```
PaymentProvider (interface)
├── JazzCashProvider    → HTTPS POST to JazzCash API
├── EasyPaisaProvider   → HTTPS POST to EasyPaisa API
├── CODProvider         → Internal tracking, no external API
└── CardProvider        → Stripe/2Checkout for cards (future)
```

**JazzCash Integration**:
- Endpoint: `https://sandbox.jazzcash.com.pk/` (sandbox), `https://payments.jazzcash.com.pk/` (production)
- Auth: Merchant ID + password + secure hash (SHA256)
- Flow: Redirect-based checkout, webhook callback on completion

**EasyPaisa Integration**:
- Similar redirect flow
- Webhook for payment confirmation
- Requires business registration with Telenor

**COD Handling**:
- Order created with `payment_status: 'pending_cod'`
- Courier collects payment, marks delivered
- Reconciliation via courier API or manual upload

### 5. Shipping Providers (Pakistan)

**Decision**: TCS and Leopards Courier with tracking integration

**Rationale**:
- TCS: Largest network, reliable tracking API
- Leopards: Cost-effective, good urban coverage
- Both support COD collection and remittance

**Integration Approach**:
```
ShippingProvider (interface)
├── TCSProvider
│   ├── createShipment() → Booking API
│   ├── getTracking() → Tracking API
│   └── calculateRates() → Rate API
└── LeopardsProvider
    └── [similar methods]
```

**Rate Calculation**:
- Weight-based pricing with city tier multipliers
- Karachi/Lahore/Islamabad: Tier 1
- Other major cities: Tier 2
- Remote areas: Tier 3 (longer delivery)

### 6. AI Chatbot (Gemini LLM)

**Decision**: Google Generative AI SDK with function calling (agentic workflow)

**Rationale**:
- Gemini 1.5 Pro supports function calling for tool use
- Agentic workflow: intent detection → tool execution → response generation
- Cost-effective compared to GPT-4 for chat volume
- Good multilingual support (English + Urdu)

**Tool Definitions**:
```typescript
const chatbotTools = [
  {
    name: "getOrderStatus",
    description: "Get status of a customer order",
    parameters: { orderId: "string" }
  },
  {
    name: "getSizeRecommendation",
    description: "Recommend size based on measurements",
    parameters: { category: "string", chest: "number", waist: "number" }
  },
  {
    name: "searchProducts",
    description: "Search product catalog",
    parameters: { query: "string", category?: "string" }
  },
  {
    name: "initiateReturn",
    description: "Start return process for an order",
    parameters: { orderId: "string", reason: "string" }
  },
  {
    name: "escalateToHuman",
    description: "Transfer to WhatsApp support",
    parameters: { summary: "string", customerPhone?: "string" }
  }
]
```

**WhatsApp Escalation**:
- WhatsApp Business API via official provider (360dialog, Twilio)
- Pre-formatted message with conversation summary
- Deep link: `https://wa.me/923001234567?text={encoded_summary}`

### 7. State Management

**Decision**: Zustand for client state, React Query for server state

**Rationale**:
- Zustand: Minimal boilerplate, TypeScript-first, persist middleware for cart
- React Query (TanStack Query): Caching, refetching, optimistic updates
- Server state (products, orders) via React Query
- Client state (cart, UI) via Zustand

**Cart Persistence**:
- Logged-in users: Server-side cart in database
- Guest users: Zustand with localStorage persistence
- Merge on login: Server cart takes precedence, add guest items

### 8. Image Storage & CDN

**Decision**: Cloudinary or Uploadcare for images, Vercel Edge for CDN

**Rationale**:
- On-the-fly transformations (resize, WebP/AVIF conversion)
- Responsive images with automatic srcset generation
- Edge caching closer to Pakistan users
- Handles admin uploads with client-side SDK

**Configuration**:
- Max upload size: 10MB
- Allowed formats: JPEG, PNG, WebP
- Auto-convert to WebP for delivery
- Generate sizes: thumbnail (150px), card (400px), detail (800px), zoom (1600px)

### 9. Search & Filtering

**Decision**: PostgreSQL full-text search with pg_trgm for MVP; Elasticsearch upgrade path

**Rationale**:
- Product catalog < 10,000 items initially; PostgreSQL sufficient
- pg_trgm enables fuzzy matching and typo tolerance
- Faceted filtering via SQL queries
- Elasticsearch migration when catalog exceeds 50,000 products

**Implementation**:
```sql
-- Search index
CREATE INDEX products_search_idx ON products
USING GIN (to_tsvector('english', name || ' ' || description));

-- Trigram index for fuzzy search
CREATE INDEX products_trgm_idx ON products
USING GIN (name gin_trgm_ops);
```

### 10. Email Service

**Decision**: Resend for transactional emails

**Rationale**:
- Simple API, excellent deliverability
- React Email for template components
- Generous free tier for MVP
- Fallback: SendGrid or AWS SES

**Email Types**:
- Order confirmation
- Shipping updates
- Password reset
- Welcome email
- Back-in-stock notifications
- Abandoned cart (phase 2)

## Pakistan-Specific Considerations

### Currency & Pricing
- Primary: PKR (Pakistani Rupee)
- Display format: Rs. 1,234 or PKR 1,234
- No decimal places (prices always whole numbers)
- Multi-currency: USD, GBP, EUR for international visitors
- Exchange rate API: Open Exchange Rates or Fixer.io

### Address Format
```
Name
Street Address
City, Province
Postal Code (optional - not always used)
Phone (required for delivery)
```

### Phone Validation
- Format: +92 3XX XXXXXXX (mobile) or +92 XX XXXXXXXX (landline)
- Mobile carriers: Jazz, Telenor, Zong, Ufone
- SMS notifications for order updates

### Tax (FBR Compliance)
- Sales tax varies by province (13-16%)
- Display tax-inclusive prices to customers
- Generate tax invoices for business customers
- FBR integration optional for documented sellers

## Performance Optimizations

### Image Loading
- Lazy loading below fold
- LQIP (Low Quality Image Placeholder) blur-up
- Priority loading for above-fold hero images
- WebP with JPEG fallback

### Bundle Optimization
- Route-based code splitting (automatic in Next.js)
- Dynamic imports for heavy components (chatbot, admin charts)
- Tree shaking enabled
- No barrel imports (direct file imports)

### Caching Strategy
- Static pages: ISR with 60-second revalidation
- Product pages: SSR with Redis cache (5-minute TTL)
- API responses: React Query with stale-while-revalidate
- Session data: Redis with 24-hour TTL

## Security Research

### PCI Compliance Notes
- Never store full card numbers
- Use tokenization via payment provider
- All payment pages must be HTTPS
- Log payment events without sensitive data

### Rate Limiting Strategy
- Anonymous: 100 req/min per IP
- Authenticated: 1000 req/min per user
- Checkout endpoints: 10 req/min (prevent abuse)
- Admin APIs: 500 req/min per admin

### Common Attack Vectors
- Cart manipulation: Server-side price validation
- Coupon abuse: Single-use tracking, rate limiting
- Account enumeration: Generic error messages
- COD fraud: Phone verification, order limits

## Conclusion

All technical decisions align with:
- Constitution requirements (performance, security, mobile-first)
- Pakistan market needs (local payments, shipping, currency)
- Scalability path (PostgreSQL → Elasticsearch, Vercel → K8s)
- Development velocity (Next.js, Prisma, established patterns)
