# Quickstart: GarmentLoop E-Commerce Platform

**Date**: 2025-12-21
**Branch**: `001-garmentloop-ecommerce`

## Prerequisites

- **Node.js**: 20.x or later
- **pnpm**: 8.x or later (recommended) or npm 10.x
- **PostgreSQL**: 15.x or later (local or managed)
- **Redis**: 7.x or later (local or Upstash)
- **Git**: 2.x or later

## Quick Setup

### 1. Clone and Install

```bash
# Clone repository
git clone <repository-url>
cd garmentloop

# Install dependencies
pnpm install
```

### 2. Environment Configuration

```bash
# Copy example env file
cp .env.example .env.local
```

Edit `.env.local` with your values:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/garmentloop?schema=public"

# Redis
REDIS_URL="redis://localhost:6379"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-min-32-chars"

# OAuth Providers (optional for dev)
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
APPLE_CLIENT_ID=""
APPLE_CLIENT_SECRET=""

# Gemini AI
GEMINI_API_KEY="your-gemini-api-key"

# Payment Gateways (sandbox credentials)
JAZZCASH_MERCHANT_ID=""
JAZZCASH_PASSWORD=""
JAZZCASH_INTEGRITY_SALT=""
EASYPAISA_STORE_ID=""
EASYPAISA_STORE_PASSWORD=""

# Shipping (sandbox credentials)
TCS_API_KEY=""
LEOPARDS_API_KEY=""

# WhatsApp Business
WHATSAPP_BUSINESS_PHONE="+923001234567"

# Image Upload
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""

# Email
RESEND_API_KEY=""
EMAIL_FROM="GarmentLoop <noreply@garmentloop.pk>"
```

### 3. Database Setup

```bash
# Generate Prisma client
pnpm prisma generate

# Run migrations
pnpm prisma migrate dev

# Seed initial data (categories, admin user)
pnpm prisma db seed
```

### 4. Start Development Server

```bash
# Start Next.js dev server
pnpm dev
```

Application available at:
- **Storefront**: http://localhost:3000
- **Admin Portal**: http://localhost:3000/admin

### 5. Default Admin Credentials

After seeding:
- **Email**: admin@garmentloop.pk
- **Password**: Admin123!
- **2FA**: Disabled for development

## Development Workflow

### Project Scripts

```bash
# Development
pnpm dev              # Start dev server with hot reload
pnpm build            # Production build
pnpm start            # Start production server

# Database
pnpm prisma studio    # Open Prisma Studio (DB GUI)
pnpm prisma migrate   # Create/run migrations
pnpm db:seed          # Run seed script

# Testing
pnpm test             # Run unit tests
pnpm test:e2e         # Run Playwright E2E tests
pnpm test:coverage    # Generate coverage report

# Code Quality
pnpm lint             # ESLint check
pnpm lint:fix         # Fix lint errors
pnpm format           # Prettier format
pnpm typecheck        # TypeScript check

# Bundle Analysis
pnpm analyze          # Analyze bundle size
```

### Directory Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (storefront)/       # Customer-facing routes
│   ├── (admin)/            # Admin portal routes
│   └── api/                # API routes
├── components/             # React components
├── lib/                    # Business logic & utilities
├── hooks/                  # Custom React hooks
├── stores/                 # Zustand state stores
├── types/                  # TypeScript definitions
└── styles/                 # Global styles

prisma/
├── schema.prisma           # Database schema
├── migrations/             # Migration files
└── seed.ts                 # Seed data

tests/
├── unit/                   # Unit tests
├── integration/            # Integration tests
└── e2e/                    # Playwright tests
```

## Key Integrations

### Payment Testing (Sandbox)

**JazzCash Sandbox**:
- Test card: 4111 1111 1111 1111
- Expiry: Any future date
- CVV: Any 3 digits

**EasyPaisa Sandbox**:
- Test phone: 03001234567
- OTP: 123456

**COD**:
- No external integration needed
- Order created with `payment_status: pending_cod`

### Chatbot Testing

```bash
# Test Gemini connection
curl http://localhost:3000/api/v1/chat/test

# Start conversation
curl -X POST http://localhost:3000/api/v1/chat/conversations \
  -H "Content-Type: application/json" \
  -d '{"initialMessage": "What sizes do you have for jackets?"}'
```

### Email Testing

For local development, use [Mailpit](https://github.com/axllent/mailpit):

```bash
# Install and run Mailpit
docker run -d -p 8025:8025 -p 1025:1025 axllent/mailpit

# Update .env.local
EMAIL_SERVER="smtp://localhost:1025"
```

View emails at http://localhost:8025

## Validation Checklist

Before marking setup complete, verify:

- [ ] `pnpm dev` starts without errors
- [ ] Can access http://localhost:3000 (storefront)
- [ ] Can access http://localhost:3000/admin (admin login page)
- [ ] Prisma Studio connects to database (`pnpm prisma studio`)
- [ ] Can log in with default admin credentials
- [ ] Environment variables loaded (check console for warnings)
- [ ] `pnpm typecheck` passes
- [ ] `pnpm lint` passes

## Common Issues

### Database Connection Errors

```bash
# Check PostgreSQL is running
pg_isready -h localhost -p 5432

# Create database if not exists
createdb garmentloop

# Reset database (WARNING: destroys data)
pnpm prisma migrate reset
```

### Redis Connection Errors

```bash
# Check Redis is running
redis-cli ping

# Start Redis (Docker)
docker run -d -p 6379:6379 redis:7-alpine
```

### Port Already in Use

```bash
# Find process on port 3000
lsof -i :3000

# Kill process
kill -9 <PID>

# Or use different port
PORT=3001 pnpm dev
```

### Prisma Client Issues

```bash
# Regenerate client after schema changes
pnpm prisma generate

# If types are stale
rm -rf node_modules/.prisma
pnpm prisma generate
```

## Environment-Specific Notes

### Vercel Deployment

```bash
# Install Vercel CLI
pnpm add -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
```

### Docker Development

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

`docker-compose.yml` example:
```yaml
version: '3.8'
services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: garmentloop
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

volumes:
  postgres_data:
```

## Next Steps

1. **Review spec.md**: Understand feature requirements
2. **Review data-model.md**: Understand entity relationships
3. **Review contracts/**: Understand API specifications
4. **Run `/sp.tasks`**: Generate implementation tasks
5. **Start with P1 user story**: Product browsing (foundational)

## Support

- **Documentation**: `specs/001-garmentloop-ecommerce/`
- **Constitution**: `.specify/memory/constitution.md`
- **Issues**: Create GitHub issue with `001-garmentloop-ecommerce` label
