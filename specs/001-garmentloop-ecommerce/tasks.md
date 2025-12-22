# Implementation Tasks: GarmentLoop E-Commerce Platform

**Branch**: `001-garmentloop-ecommerce` | **Date**: 2025-12-21
**Spec**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

## Task Format

```
- [ ] [TaskID] [Priority] [UserStory] Description
      Files: affected files
      Tests: test requirements
      Acceptance: criteria from spec
```

## Dependencies

```
Phase 1 (Setup) → Phase 2 (Foundation) → US1 (Products) → US2 (Accounts) → US3 (Checkout) → US4 (Chatbot) → US5 (Admin) → US6 (Pricing) → Phase 9 (Polish)
```

---

## Phase 1: Project Setup

### Task Group: Environment & Configuration

- [x] [T001] [P0] [Setup] Initialize Next.js 15 project with TypeScript strict mode
      Files: `package.json`, `tsconfig.json`, `next.config.mjs`
      Tests: `pnpm build` succeeds, `pnpm typecheck` passes
      Acceptance: Project scaffolded with App Router, TypeScript 5.3+

- [x] [T002] [P0] [Setup] Configure Tailwind CSS with design tokens
      Files: `tailwind.config.ts`, `src/styles/globals.css`
      Tests: Tailwind classes compile correctly
      Acceptance: Custom colors, spacing, fonts defined for GarmentLoop brand

- [x] [T003] [P0] [Setup] Setup Prisma with PostgreSQL schema
      Files: `prisma/schema.prisma`, `src/lib/db/index.ts`
      Tests: `pnpm prisma validate` passes
      Acceptance: All 11 entities from data-model.md defined with relations

- [x] [T004] [P0] [Setup] Configure environment variables structure
      Files: `.env.example`, `.env.local`, `src/lib/env.ts`
      Tests: Zod validation of env vars
      Acceptance: All variables from quickstart.md documented

- [x] [T005] [P0] [Setup] Setup ESLint, Prettier, and Husky pre-commit hooks
      Files: `.eslintrc.json`, `.prettierrc`, `.husky/pre-commit`
      Tests: Lint and format checks pass
      Acceptance: Code quality gates enforced on commit

- [x] [T006] [P0] [Setup] Configure Vitest for unit testing
      Files: `vitest.config.ts`, `tests/unit/setup.ts`
      Tests: Sample test runs
      Acceptance: Vitest configured with React Testing Library

- [x] [T007] [P0] [Setup] Configure Playwright for E2E testing
      Files: `playwright.config.ts`, `tests/e2e/`
      Tests: Sample E2E test runs
      Acceptance: Playwright configured for chromium, firefox, webkit

---

## Phase 2: Foundational Infrastructure

### Task Group: Database & ORM

- [ ] [T008] [P0] [Foundation] Create initial Prisma migration
      Files: `prisma/migrations/`, `prisma/schema.prisma`
      Tests: `pnpm prisma migrate dev` succeeds
      Acceptance: All tables created with indexes from data-model.md

- [x] [T009] [P0] [Foundation] Create Prisma seed script with sample data
      Files: `prisma/seed.ts`, `prisma/seed-data/`
      Tests: `pnpm prisma db seed` succeeds
      Acceptance: Categories, sample products, admin user seeded

- [x] [T010] [P0] [Foundation] Create Prisma client singleton and utilities
      Files: `src/lib/db/client.ts`, `src/lib/db/utils.ts`
      Tests: Unit tests for pagination, filtering helpers
      Acceptance: Type-safe client export, pagination helper functions

### Task Group: Authentication

- [x] [T011] [P0] [Foundation] Configure NextAuth.js with credentials provider
      Files: `src/app/api/auth/[...nextauth]/route.ts`, `src/lib/auth/config.ts`
      Tests: Login/logout flow tests
      Acceptance: FR-009 customer login with email/password

- [x] [T012] [P1] [Foundation] Add Google OAuth provider
      Files: `src/lib/auth/config.ts`
      Tests: OAuth flow integration test
      Acceptance: FR-010 Google sign-in works

- [ ] [T013] [P1] [Foundation] Add Apple OAuth provider
      Files: `src/lib/auth/config.ts`
      Tests: OAuth flow integration test
      Acceptance: FR-010 Apple sign-in works

- [x] [T014] [P0] [Foundation] Create auth middleware and session helpers
      Files: `src/lib/auth/middleware.ts`, `src/lib/auth/session.ts`
      Tests: Unit tests for auth checks
      Acceptance: Protected routes redirect to login, session data accessible

- [ ] [T015] [P1] [Foundation] Implement password reset flow
      Files: `src/app/api/auth/reset-password/route.ts`, `src/app/(storefront)/reset-password/page.tsx`
      Tests: E2E password reset test
      Acceptance: US2-AC4 secure reset link valid 24 hours

### Task Group: API Structure

- [x] [T016] [P0] [Foundation] Create API route structure with versioning
      Files: `src/app/api/v1/`, `src/lib/api/response.ts`
      Tests: API structure test
      Acceptance: /api/v1/* pattern established

- [x] [T017] [P0] [Foundation] Create Zod schemas for API validation
      Files: `src/lib/validations/`, `src/types/api.ts`
      Tests: Schema validation tests
      Acceptance: Input validation on all endpoints per contracts/*.yaml

- [x] [T018] [P0] [Foundation] Implement rate limiting middleware
      Files: `src/lib/api/rate-limit.ts`, `src/middleware.ts`
      Tests: Rate limit tests
      Acceptance: 100 req/min anonymous, 1000 req/min authenticated

- [x] [T019] [P0] [Foundation] Create error handling utilities
      Files: `src/lib/api/errors.ts`, `src/types/errors.ts`
      Tests: Error handling tests
      Acceptance: Consistent error responses per OpenAPI specs

### Task Group: UI Foundation

- [x] [T020] [P0] [Foundation] Create base UI component library
      Files: `src/components/ui/button.tsx`, `src/components/ui/input.tsx`, `src/components/ui/card.tsx`
      Tests: Component unit tests
      Acceptance: Reusable, accessible components with variants

- [x] [T021] [P0] [Foundation] Create layout components (Header, Footer, Navigation)
      Files: `src/components/storefront/layout/`
      Tests: Layout tests
      Acceptance: Responsive header with cart icon, category nav, footer

- [x] [T022] [P0] [Foundation] Setup Zustand stores structure
      Files: `src/stores/cart.ts`, `src/stores/ui.ts`
      Tests: Store unit tests
      Acceptance: Cart state persists, UI state for modals/drawers

---

## Phase 3: US1 - Browse and Discover Products (P1) 🎯 MVP

### Task Group: Category System

- [x] [T023] [P1] [US1] Create Category API endpoints
      Files: `src/app/api/v1/categories/route.ts`, `src/app/api/v1/categories/[slug]/route.ts`
      Tests: API tests for list/get category
      Acceptance: FR-001 categories displayed, FR-002 nested subcategories

- [x] [T024] [P1] [US1] Create category listing page
      Files: `src/app/(storefront)/categories/page.tsx`, `src/app/(storefront)/categories/[slug]/page.tsx`
      Tests: E2E category navigation
      Acceptance: US1-AC1 click category shows products

- [x] [T025] [P1] [US1] Create category navigation component
      Files: `src/components/storefront/category-nav.tsx`
      Tests: Navigation component tests
      Acceptance: Dropdown/mega menu with category hierarchy

### Task Group: Product Catalog

- [x] [T026] [P1] [US1] Create Products API endpoints
      Files: `src/app/api/v1/products/route.ts`, `src/app/api/v1/products/[slug]/route.ts`
      Tests: API tests per api-products.yaml
      Acceptance: FR-003 product attributes, FR-004 filtering, FR-005 sorting

- [x] [T027] [P1] [US1] Implement product search with filters
      Files: `src/lib/db/queries/products.ts`, `src/app/api/v1/products/search/route.ts`
      Tests: Search/filter tests
      Acceptance: US1-AC4 filters by size, color, price work

- [x] [T028] [P1] [US1] Create product listing page with grid/list views
      Files: `src/app/(storefront)/products/page.tsx`, `src/components/storefront/product-grid.tsx`
      Tests: E2E product listing test
      Acceptance: Products displayed with images, names, prices

- [x] [T029] [P1] [US1] Create product detail page
      Files: `src/app/(storefront)/products/[slug]/page.tsx`
      Tests: E2E product detail test
      Acceptance: FR-003 all product info displayed, variant selection

- [x] [T030] [P1] [US1] Create product card component
      Files: `src/components/storefront/product-card.tsx`
      Tests: Component tests
      Acceptance: Image, name, price, quick add-to-cart

- [x] [T031] [P1] [US1] Implement product image gallery
      Files: `src/components/storefront/image-gallery.tsx`
      Tests: Gallery interaction tests
      Acceptance: Multiple images with zoom, thumbnails

### Task Group: Size Charts

- [x] [T032] [P1] [US1] Create Size Chart API endpoint
      Files: `src/app/api/v1/categories/[slug]/size-chart/route.ts`
      Tests: API test
      Acceptance: FR-006 size charts by category

- [x] [T033] [P1] [US1] Create size chart modal component
      Files: `src/components/storefront/size-chart-modal.tsx`
      Tests: Modal tests
      Acceptance: US1-AC3 size guide with measurements in cm/inches, FR-007

- [x] [T034] [P1] [US1] Add fit type indicator to product pages
      Files: `src/components/storefront/fit-indicator.tsx`
      Tests: Component test
      Acceptance: FR-008 Slim/Regular/Relaxed fit displayed

### Task Group: Banners

- [x] [T035] [P1] [US1] Create Banners API endpoint
      Files: `src/app/api/v1/banners/route.ts`
      Tests: API test per api-products.yaml
      Acceptance: FR-022 rotating banners, FR-024 scheduling

- [x] [T036] [P1] [US1] Create animated banner carousel component
      Files: `src/components/storefront/banner-carousel.tsx`
      Tests: Carousel tests, animation tests
      Acceptance: US1-AC2 5-second rotation, smooth transitions, clickable

- [x] [T037] [P1] [US1] Create homepage with banners and featured products
      Files: `src/app/(storefront)/page.tsx`
      Tests: E2E homepage test
      Acceptance: Banners visible, featured products section

### Task Group: Product Reviews

- [ ] [T038] [P2] [US1] Create Reviews API endpoints
      Files: `src/app/api/v1/products/[slug]/reviews/route.ts`
      Tests: API tests per api-products.yaml
      Acceptance: FR-046 verified purchaser reviews

- [ ] [T039] [P2] [US1] Create product reviews component
      Files: `src/components/storefront/product-reviews.tsx`
      Tests: Component tests
      Acceptance: Rating display, review list, verified badge

- [ ] [T040] [P2] [US1] Create review submission form
      Files: `src/components/storefront/review-form.tsx`
      Tests: Form validation tests
      Acceptance: Rating 1-5, title, content required for verified purchasers

---

## Phase 4: US2 - Customer Registration and Profile (P2)

### Task Group: Registration & Login

- [ ] [T041] [P2] [US2] Create customer registration page
      Files: `src/app/(storefront)/register/page.tsx`, `src/app/api/v1/auth/register/route.ts`
      Tests: E2E registration test
      Acceptance: US2-AC1 registration with verification email, FR-014 password rules

- [ ] [T042] [P2] [US2] Create email verification flow
      Files: `src/app/(storefront)/verify-email/page.tsx`, `src/app/api/v1/auth/verify-email/route.ts`
      Tests: E2E verification test
      Acceptance: US2-AC1 account activated after verification

- [ ] [T043] [P2] [US2] Create login page
      Files: `src/app/(storefront)/login/page.tsx`
      Tests: E2E login test
      Acceptance: US2-AC2 login shows dashboard with orders

### Task Group: Customer Dashboard

- [ ] [T044] [P2] [US2] Create customer account layout
      Files: `src/app/(storefront)/account/layout.tsx`
      Tests: Layout test
      Acceptance: Sidebar navigation, protected routes

- [ ] [T045] [P2] [US2] Create customer dashboard page
      Files: `src/app/(storefront)/account/page.tsx`
      Tests: E2E dashboard test
      Acceptance: US2-AC2 recent orders, saved items, recommendations

- [ ] [T046] [P2] [US2] Create profile management page
      Files: `src/app/(storefront)/account/profile/page.tsx`, `src/app/api/v1/customers/me/route.ts`
      Tests: E2E profile update test
      Acceptance: Update name, email, phone, password

### Task Group: Address Management

- [ ] [T047] [P2] [US2] Create Address API endpoints
      Files: `src/app/api/v1/customers/me/addresses/route.ts`
      Tests: API tests per api-auth.yaml
      Acceptance: FR-011 multiple addresses CRUD

- [ ] [T048] [P2] [US2] Create address management page
      Files: `src/app/(storefront)/account/addresses/page.tsx`
      Tests: E2E address test
      Acceptance: US2-AC3 add/edit/delete addresses, set default

- [ ] [T049] [P2] [US2] Create address form component
      Files: `src/components/storefront/address-form.tsx`
      Tests: Form validation tests
      Acceptance: Pakistan provinces dropdown, phone format validation

### Task Group: Wishlist

- [ ] [T050] [P2] [US2] Create Wishlist API endpoints
      Files: `src/app/api/v1/customers/me/wishlist/route.ts`
      Tests: API tests per api-auth.yaml
      Acceptance: FR-013 save items to wishlist

- [ ] [T051] [P2] [US2] Create wishlist page
      Files: `src/app/(storefront)/account/wishlist/page.tsx`
      Tests: E2E wishlist test
      Acceptance: View saved items, add to cart, remove

- [ ] [T052] [P2] [US2] Add wishlist button to product cards
      Files: `src/components/storefront/wishlist-button.tsx`
      Tests: Component test
      Acceptance: Toggle wishlist status, heart icon indicator

### Task Group: Order History

- [ ] [T053] [P2] [US2] Create order history page
      Files: `src/app/(storefront)/account/orders/page.tsx`, `src/app/api/v1/orders/route.ts`
      Tests: E2E order history test
      Acceptance: FR-012 order list with status, pagination

- [ ] [T054] [P2] [US2] Create order detail page
      Files: `src/app/(storefront)/account/orders/[orderNumber]/page.tsx`
      Tests: E2E order detail test
      Acceptance: FR-049 order tracking, status timeline

---

## Phase 5: US3 - Shopping Cart and Checkout (P3)

### Task Group: Cart

- [ ] [T055] [P1] [US3] Create Cart API endpoints
      Files: `src/app/api/v1/cart/route.ts`, `src/app/api/v1/cart/items/route.ts`
      Tests: API tests per api-orders.yaml
      Acceptance: Add/update/remove items, get cart

- [ ] [T056] [P1] [US3] Create cart Zustand store
      Files: `src/stores/cart.ts`
      Tests: Store unit tests
      Acceptance: FR-015 cart persists for logged-in, session-based for guests

- [ ] [T057] [P1] [US3] Create add-to-cart functionality
      Files: `src/components/storefront/add-to-cart.tsx`
      Tests: Component tests
      Acceptance: US3-AC1 select size/color, add to cart, icon updates

- [ ] [T058] [P1] [US3] Create cart drawer/page
      Files: `src/app/(storefront)/cart/page.tsx`, `src/components/storefront/cart-drawer.tsx`
      Tests: E2E cart test
      Acceptance: US3-AC2 items with images, quantities, totals

- [ ] [T059] [P1] [US3] Implement quantity update and item removal
      Files: `src/components/storefront/cart-item.tsx`
      Tests: Interaction tests
      Acceptance: FR-017 editable quantities, remove button

### Task Group: Discount Codes

- [ ] [T060] [P2] [US3] Create discount code validation API
      Files: `src/app/api/v1/cart/discount/route.ts`
      Tests: API tests
      Acceptance: US3-AC3 apply/remove discount codes

- [ ] [T061] [P2] [US3] Create discount code input component
      Files: `src/components/storefront/discount-input.tsx`
      Tests: Component tests
      Acceptance: FR-028 percentage and fixed discounts

### Task Group: Checkout Flow

- [ ] [T062] [P1] [US3] Create checkout page layout
      Files: `src/app/(storefront)/checkout/page.tsx`, `src/app/(storefront)/checkout/layout.tsx`
      Tests: E2E checkout flow test
      Acceptance: Multi-step: shipping → payment → review → confirm

- [ ] [T063] [P1] [US3] Create shipping address step
      Files: `src/components/storefront/checkout/shipping-step.tsx`
      Tests: Step tests
      Acceptance: Select saved address or enter new

- [ ] [T064] [P1] [US3] Create shipping method selection
      Files: `src/app/api/v1/checkout/shipping-rates/route.ts`, `src/components/storefront/checkout/shipping-method.tsx`
      Tests: API and component tests
      Acceptance: FR-018 shipping costs displayed, TCS/Leopards options

- [ ] [T065] [P1] [US3] Create payment method selection
      Files: `src/components/storefront/checkout/payment-step.tsx`
      Tests: Component tests
      Acceptance: FR-019 JazzCash, EasyPaisa, bank, card, COD options

- [ ] [T066] [P1] [US3] Create order review step
      Files: `src/components/storefront/checkout/review-step.tsx`
      Tests: Component tests
      Acceptance: Full order summary with breakdown

- [ ] [T067] [P1] [US3] Implement guest checkout
      Files: `src/components/storefront/checkout/guest-form.tsx`
      Tests: E2E guest checkout test
      Acceptance: FR-016 checkout without account

### Task Group: Payment Integration

- [ ] [T068] [P1] [US3] Create payment adapter interface
      Files: `src/lib/payments/types.ts`, `src/lib/payments/adapter.ts`
      Tests: Interface tests
      Acceptance: Abstraction for multiple payment gateways

- [ ] [T069] [P1] [US3] Implement JazzCash payment integration
      Files: `src/lib/payments/jazzcash.ts`, `src/app/api/v1/payments/callback/jazzcash/route.ts`
      Tests: Integration tests with sandbox
      Acceptance: FR-019 JazzCash mobile payments

- [ ] [T070] [P1] [US3] Implement EasyPaisa payment integration
      Files: `src/lib/payments/easypaisa.ts`, `src/app/api/v1/payments/callback/easypaisa/route.ts`
      Tests: Integration tests with sandbox
      Acceptance: FR-019 EasyPaisa mobile payments

- [ ] [T071] [P1] [US3] Implement COD (Cash on Delivery) handler
      Files: `src/lib/payments/cod.ts`
      Tests: Unit tests
      Acceptance: FR-019 COD creates order with pending_cod status

- [ ] [T072] [P2] [US3] Implement bank transfer option
      Files: `src/lib/payments/bank-transfer.ts`
      Tests: Unit tests
      Acceptance: FR-019 show bank details, manual verification

### Task Group: Order Processing

- [ ] [T073] [P1] [US3] Create order creation API
      Files: `src/app/api/v1/checkout/route.ts`
      Tests: API tests per api-orders.yaml
      Acceptance: Create order, decrement inventory, generate order number

- [ ] [T074] [P1] [US3] Implement inventory validation at checkout
      Files: `src/lib/checkout/inventory.ts`
      Tests: Race condition tests
      Acceptance: Edge case: out-of-stock during checkout handled

- [ ] [T075] [P1] [US3] Create order confirmation page
      Files: `src/app/(storefront)/checkout/confirmation/[orderNumber]/page.tsx`
      Tests: E2E confirmation test
      Acceptance: US3-AC4 order number displayed

- [ ] [T076] [P1] [US3] Implement order confirmation email
      Files: `src/lib/email/order-confirmation.ts`, `src/lib/email/templates/`
      Tests: Email template tests
      Acceptance: FR-020 email within 2 minutes, FR-021 unique order number

### Task Group: Order Management (Customer)

- [ ] [T077] [P2] [US3] Implement order cancellation
      Files: `src/app/api/v1/orders/[orderNumber]/cancel/route.ts`
      Tests: API tests
      Acceptance: Cancel before shipped, restore inventory

- [ ] [T078] [P2] [US3] Implement return initiation
      Files: `src/app/api/v1/orders/[orderNumber]/return/route.ts`
      Tests: API tests
      Acceptance: FR-050 returns from delivered orders

---

## Phase 6: US4 - AI Customer Support Chatbot (P4)

### Task Group: Chatbot Infrastructure

- [ ] [T079] [P2] [US4] Setup Gemini SDK integration
      Files: `src/lib/chatbot/gemini.ts`
      Tests: SDK connection test
      Acceptance: Gemini API connected, model configured

- [ ] [T080] [P2] [US4] Create chatbot conversation API
      Files: `src/app/api/v1/chat/conversations/route.ts`, `src/app/api/v1/chat/conversations/[id]/route.ts`
      Tests: API tests per api-chatbot.yaml
      Acceptance: Create/get conversation

- [ ] [T081] [P2] [US4] Create message sending API with streaming
      Files: `src/app/api/v1/chat/conversations/[id]/messages/route.ts`, `src/app/api/v1/chat/conversations/[id]/stream/route.ts`
      Tests: Streaming tests
      Acceptance: FR-039 natural language responses

### Task Group: Agentic Workflow

- [ ] [T082] [P2] [US4] Define chatbot tools schema
      Files: `src/lib/chatbot/tools.ts`
      Tests: Schema validation tests
      Acceptance: FR-044 tool definitions for order lookup, size help

- [ ] [T083] [P2] [US4] Implement order status lookup tool
      Files: `src/lib/chatbot/tools/order-status.ts`
      Tests: Tool execution tests
      Acceptance: US4-AC3 retrieve and display order status

- [ ] [T084] [P2] [US4] Implement size recommendation tool
      Files: `src/lib/chatbot/tools/size-recommendation.ts`, `src/app/api/v1/chat/size-recommendation/route.ts`
      Tests: Recommendation accuracy tests
      Acceptance: US4-AC2 specific size recommendations from measurements

- [ ] [T085] [P2] [US4] Implement product search tool
      Files: `src/lib/chatbot/tools/product-search.ts`
      Tests: Tool execution tests
      Acceptance: FR-039 find products via chat

- [ ] [T086] [P2] [US4] Create agentic workflow orchestrator
      Files: `src/lib/chatbot/agent.ts`
      Tests: Workflow tests
      Acceptance: FR-044 understand → gather → execute → confirm flow

### Task Group: Chatbot UI

- [ ] [T087] [P2] [US4] Create chat widget component
      Files: `src/components/chatbot/chat-widget.tsx`
      Tests: Component tests
      Acceptance: US4-AC1 persistent icon on all pages, opens chat window

- [ ] [T088] [P2] [US4] Create chat message components
      Files: `src/components/chatbot/message-bubble.tsx`, `src/components/chatbot/typing-indicator.tsx`
      Tests: Component tests
      Acceptance: User/assistant messages styled, typing indicator

- [ ] [T089] [P2] [US4] Create quick action buttons
      Files: `src/components/chatbot/quick-actions.tsx`
      Tests: Component tests
      Acceptance: US4-AC1 Order Status, Size Help, Returns, Browse suggestions

- [ ] [T090] [P2] [US4] Implement streaming response display
      Files: `src/hooks/use-chat-stream.ts`
      Tests: Streaming hook tests
      Acceptance: SC-005 responses within 3 seconds

### Task Group: Escalation

- [ ] [T091] [P2] [US4] Implement WhatsApp escalation handler
      Files: `src/lib/chatbot/whatsapp.ts`, `src/app/api/v1/chat/conversations/[id]/escalate/route.ts`
      Tests: Escalation tests
      Acceptance: US4-AC4, FR-042 WhatsApp handoff with context summary

- [ ] [T092] [P2] [US4] Create conversation rating API
      Files: `src/app/api/v1/chat/conversations/[id]/rate/route.ts`
      Tests: API tests
      Acceptance: FR-043 conversation logging for quality

- [ ] [T093] [P3] [US4] Implement chatbot fallback for service unavailable
      Files: `src/components/chatbot/fallback.tsx`
      Tests: Fallback UI tests
      Acceptance: Edge case: graceful degradation to WhatsApp + email

---

## Phase 7: US5 - Admin Product Management Portal (P5)

### Task Group: Admin Authentication

- [ ] [T094] [P2] [US5] Create admin login page
      Files: `src/app/(admin)/login/page.tsx`, `src/app/api/v1/admin/auth/login/route.ts`
      Tests: E2E admin login test
      Acceptance: FR-031 admin auth with 2FA

- [ ] [T095] [P2] [US5] Implement admin session management
      Files: `src/lib/auth/admin-session.ts`
      Tests: Session tests
      Acceptance: Separate admin sessions, JWT tokens

- [ ] [T096] [P3] [US5] Implement 2FA (TOTP) for admin
      Files: `src/lib/auth/totp.ts`, `src/app/(admin)/2fa-setup/page.tsx`
      Tests: 2FA flow tests
      Acceptance: FR-031 two-factor authentication

### Task Group: Admin Dashboard

- [ ] [T097] [P2] [US5] Create admin layout with navigation
      Files: `src/app/(admin)/layout.tsx`, `src/components/admin/sidebar.tsx`
      Tests: Layout tests
      Acceptance: Admin navigation, role-based menu items

- [ ] [T098] [P2] [US5] Create dashboard metrics API
      Files: `src/app/api/v1/admin/dashboard/route.ts`
      Tests: API tests per api-admin.yaml
      Acceptance: FR-036 sales, top products, alerts

- [ ] [T099] [P2] [US5] Create admin dashboard page
      Files: `src/app/(admin)/dashboard/page.tsx`
      Tests: E2E dashboard test
      Acceptance: US5-AC1 daily sales, low stock, pending orders

### Task Group: Product Management

- [ ] [T100] [P2] [US5] Create admin products list page
      Files: `src/app/(admin)/products/page.tsx`, `src/app/api/v1/admin/products/route.ts`
      Tests: E2E product list test
      Acceptance: FR-032 list products with filters, pagination

- [ ] [T101] [P2] [US5] Create product editor page
      Files: `src/app/(admin)/products/[id]/page.tsx`, `src/app/(admin)/products/new/page.tsx`
      Tests: E2E product edit test
      Acceptance: US5-AC2 create/edit product with variants

- [ ] [T102] [P2] [US5] Create variant management component
      Files: `src/components/admin/variant-editor.tsx`
      Tests: Component tests
      Acceptance: Add/edit/remove variants with SKU, price, inventory

- [ ] [T103] [P2] [US5] Create image upload component
      Files: `src/components/admin/image-upload.tsx`, `src/app/api/v1/admin/upload/route.ts`
      Tests: Upload tests
      Acceptance: Multiple images, drag-drop, reorder

### Task Group: Inventory Management

- [ ] [T104] [P2] [US5] Create inventory report page
      Files: `src/app/(admin)/inventory/page.tsx`, `src/app/api/v1/admin/inventory/route.ts`
      Tests: E2E inventory test
      Acceptance: FR-033 inventory levels, low stock alerts

- [ ] [T105] [P2] [US5] Create bulk inventory update
      Files: `src/app/api/v1/admin/inventory/bulk-update/route.ts`
      Tests: API tests
      Acceptance: US5-AC4 bulk quantity updates

### Task Group: Order Management (Admin)

- [ ] [T106] [P2] [US5] Create admin orders list page
      Files: `src/app/(admin)/orders/page.tsx`, `src/app/api/v1/admin/orders/route.ts`
      Tests: E2E order list test
      Acceptance: Order list with status filters, search

- [ ] [T107] [P2] [US5] Create order detail/update page
      Files: `src/app/(admin)/orders/[orderNumber]/page.tsx`, `src/app/api/v1/admin/orders/[orderNumber]/status/route.ts`
      Tests: E2E order update test
      Acceptance: Update status, add tracking, admin notes

### Task Group: Category Management

- [ ] [T108] [P2] [US5] Create category management page
      Files: `src/app/(admin)/categories/page.tsx`, `src/app/api/v1/admin/categories/route.ts`
      Tests: E2E category test
      Acceptance: FR-001 category CRUD with hierarchy

### Task Group: Banner Management

- [ ] [T109] [P2] [US5] Create banner management page
      Files: `src/app/(admin)/banners/page.tsx`, `src/app/api/v1/admin/banners/route.ts`
      Tests: E2E banner test
      Acceptance: US5-AC3 upload banners, set schedule, order

### Task Group: Discount Code Management

- [ ] [T110] [P2] [US5] Create discount code management page
      Files: `src/app/(admin)/discounts/page.tsx`, `src/app/api/v1/admin/discounts/route.ts`
      Tests: E2E discount test
      Acceptance: FR-034 create/edit codes with rules, limits

---

## Phase 8: US6 - Dynamic Pricing and Promotions (P6)

### Task Group: Price Display

- [ ] [T111] [P3] [US6] Implement sale price display component
      Files: `src/components/storefront/price-display.tsx`
      Tests: Component tests
      Acceptance: US6-AC1 original/sale price, percentage saved

- [ ] [T112] [P3] [US6] Implement sale badge component
      Files: `src/components/storefront/sale-badge.tsx`
      Tests: Component tests
      Acceptance: Visual indicator for sale items

### Task Group: Automatic Discounts

- [ ] [T113] [P3] [US6] Implement quantity-based discount logic
      Files: `src/lib/pricing/quantity-discount.ts`
      Tests: Discount calculation tests
      Acceptance: US6-AC2 buy X get Y% off auto-applies

- [ ] [T114] [P3] [US6] Create discount calculation service
      Files: `src/lib/pricing/discount-service.ts`
      Tests: Service tests
      Acceptance: FR-029 quantity discounts, FR-028 code discounts

### Task Group: Cart Discount Display

- [ ] [T115] [P3] [US6] Implement cart discount breakdown
      Files: `src/components/storefront/cart-breakdown.tsx`
      Tests: Component tests
      Acceptance: US6-AC3 clear breakdown of discounts applied

### Task Group: Tax Calculation

- [ ] [T116] [P3] [US6] Implement Pakistan tax calculation
      Files: `src/lib/pricing/tax.ts`
      Tests: Tax calculation tests
      Acceptance: FR-030 tax based on destination

---

## Phase 9: Polish and Cross-Cutting Concerns

### Task Group: Performance Optimization

- [ ] [T117] [P2] [Polish] Implement image optimization with next/image
      Files: `src/components/storefront/optimized-image.tsx`
      Tests: Image loading tests
      Acceptance: SC-002 product pages < 2s

- [ ] [T118] [P2] [Polish] Implement API response caching with Redis
      Files: `src/lib/cache/redis.ts`, `src/lib/cache/strategies.ts`
      Tests: Cache hit/miss tests
      Acceptance: API p95 < 200ms

- [ ] [T119] [P2] [Polish] Implement code splitting and lazy loading
      Files: Route segments with dynamic imports
      Tests: Bundle analysis
      Acceptance: Initial JS < 150KB gzipped

- [ ] [T120] [P2] [Polish] Add service worker for PWA
      Files: `public/sw.js`, `src/lib/pwa/register.ts`
      Tests: PWA audit
      Acceptance: Cart persists offline, basic offline page

### Task Group: SEO & Analytics

- [ ] [T121] [P2] [Polish] Implement SEO metadata for all pages
      Files: `src/lib/seo/metadata.ts`, page-level metadata exports
      Tests: SEO audit
      Acceptance: Title, description, OG tags on all pages

- [ ] [T122] [P2] [Polish] Add structured data (JSON-LD) for products
      Files: `src/components/seo/product-schema.tsx`
      Tests: Schema validation
      Acceptance: Google Rich Results eligible

- [ ] [T123] [P3] [Polish] Integrate Google Analytics
      Files: `src/lib/analytics/gtag.ts`
      Tests: Event tracking tests
      Acceptance: Page views, add-to-cart, purchases tracked

### Task Group: Notifications

- [ ] [T124] [P2] [Polish] Setup email service (Resend/SendGrid)
      Files: `src/lib/email/service.ts`
      Tests: Email delivery tests
      Acceptance: Transactional emails configured

- [ ] [T125] [P2] [Polish] Create email templates
      Files: `src/lib/email/templates/`
      Tests: Template rendering tests
      Acceptance: Order confirmation, shipping, password reset emails

- [ ] [T126] [P3] [Polish] Implement back-in-stock notifications
      Files: `src/app/api/v1/products/[slug]/notify/route.ts`
      Tests: Notification tests
      Acceptance: FR-048 email when product restocked

### Task Group: Shipping Integration

- [ ] [T127] [P2] [Polish] Implement TCS courier integration
      Files: `src/lib/shipping/tcs.ts`
      Tests: API integration tests
      Acceptance: Rate calculation, tracking lookup

- [ ] [T128] [P2] [Polish] Implement Leopards courier integration
      Files: `src/lib/shipping/leopards.ts`
      Tests: API integration tests
      Acceptance: Rate calculation, tracking lookup

### Task Group: Recommendations

- [ ] [T129] [P3] [Polish] Implement "Customers also bought" recommendations
      Files: `src/lib/recommendations/also-bought.ts`, `src/components/storefront/recommendations.tsx`
      Tests: Recommendation tests
      Acceptance: FR-047 recommendations on product pages

### Task Group: Security Hardening

- [ ] [T130] [P1] [Polish] Implement CSRF protection
      Files: `src/middleware.ts`
      Tests: Security tests
      Acceptance: CSRF tokens on state-changing requests

- [ ] [T131] [P1] [Polish] Implement XSS sanitization
      Files: `src/lib/security/sanitize.ts`
      Tests: XSS attack tests
      Acceptance: User content sanitized

- [ ] [T132] [P1] [Polish] Security headers configuration
      Files: `next.config.mjs`, `src/middleware.ts`
      Tests: Security header tests
      Acceptance: CSP, HSTS, X-Frame-Options configured

### Task Group: Monitoring & Logging

- [ ] [T133] [P2] [Polish] Setup error tracking (Sentry)
      Files: `sentry.client.config.ts`, `sentry.server.config.ts`
      Tests: Error capture tests
      Acceptance: Errors logged with context

- [ ] [T134] [P2] [Polish] Setup application logging
      Files: `src/lib/logging/logger.ts`
      Tests: Log output tests
      Acceptance: Structured logging for debugging

### Task Group: Documentation

- [ ] [T135] [P3] [Polish] Create API documentation
      Files: `src/app/api/docs/route.ts`
      Tests: Doc generation test
      Acceptance: OpenAPI spec served, Swagger UI available

- [ ] [T136] [P3] [Polish] Create admin user guide
      Files: `docs/admin-guide.md`
      Tests: N/A
      Acceptance: Guide covers all admin features

---

## Task Summary

| Phase | Tasks | Priority Distribution |
|-------|-------|----------------------|
| Phase 1: Setup | 7 | P0: 7 |
| Phase 2: Foundation | 14 | P0: 11, P1: 3 |
| Phase 3: US1 Products | 18 | P1: 16, P2: 2 |
| Phase 4: US2 Accounts | 14 | P2: 14 |
| Phase 5: US3 Checkout | 24 | P1: 18, P2: 6 |
| Phase 6: US4 Chatbot | 15 | P2: 14, P3: 1 |
| Phase 7: US5 Admin | 17 | P2: 15, P3: 2 |
| Phase 8: US6 Pricing | 6 | P3: 6 |
| Phase 9: Polish | 20 | P1: 3, P2: 12, P3: 5 |
| **Total** | **135** | P0: 18, P1: 40, P2: 63, P3: 14 |

## Critical Path

```
T001-T007 (Setup) → T008-T022 (Foundation) → T023-T037 (Products MVP) → T055-T076 (Checkout MVP)
```

**MVP Launch (P0 + P1)**: 58 tasks
**Full Feature Set (All)**: 135 tasks

## Risk Mitigation Tasks

| Risk | Mitigation Task |
|------|-----------------|
| Pakistan payment gateway integration | T069, T070 - Early spike with sandbox |
| Gemini API reliability | T093 - Fallback UI implemented |
| Inventory race conditions | T074 - Transaction-based validation |
| Image upload performance | T103, T117 - Compression + CDN |

---

## Checklist for Implementation

Before starting each phase:
- [ ] Dependencies from previous phase complete
- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] API contracts reviewed

After completing each user story:
- [ ] All acceptance scenarios pass
- [ ] Unit tests written and passing
- [ ] E2E tests for critical paths
- [ ] Code review completed
- [ ] Performance budget verified
