# Data Model: GarmentLoop E-Commerce Platform

**Date**: 2025-12-21
**Branch**: `001-garmentloop-ecommerce`

## Entity Relationship Diagram

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│  Category   │◄──────│   Product   │───────►│  SizeChart  │
└─────────────┘       └─────────────┘       └─────────────┘
      │                      │
      │ (self-ref)           │ 1:N
      ▼                      ▼
┌─────────────┐       ┌─────────────┐
│  Category   │       │ProductVariant│
│  (parent)   │       └─────────────┘
└─────────────┘              │
                             │ N:M (via CartItem/OrderItem)
                             ▼
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│  Customer   │───────│    Cart     │───────│  CartItem   │
└─────────────┘       └─────────────┘       └─────────────┘
      │
      │ 1:N
      ▼
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│   Address   │       │    Order    │───────│  OrderItem  │
└─────────────┘       └─────────────┘       └─────────────┘
      │                      │
      │                      │ 1:N
      ▼                      ▼
┌─────────────┐       ┌─────────────┐
│   Order     │       │   Payment   │
│ (shipping)  │       └─────────────┘
└─────────────┘

┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│   Banner    │       │DiscountCode │       │   Review    │
└─────────────┘       └─────────────┘       └─────────────┘

┌─────────────┐       ┌─────────────┐
│  AdminUser  │       │ChatConversation│
└─────────────┘       └─────────────┘
```

## Entity Definitions

### Category

Hierarchical product grouping with self-referential parent relationship.

```prisma
model Category {
  id          String     @id @default(cuid())
  name        String     @db.VarChar(100)
  slug        String     @unique @db.VarChar(100)
  description String?    @db.Text
  image       String?    @db.VarChar(500)
  parentId    String?
  parent      Category?  @relation("CategoryHierarchy", fields: [parentId], references: [id])
  children    Category[] @relation("CategoryHierarchy")
  products    Product[]
  sizeChart   SizeChart?
  sortOrder   Int        @default(0)
  isActive    Boolean    @default(true)
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt

  @@index([parentId])
  @@index([slug])
}
```

**Validation Rules**:
- `name`: Required, 1-100 characters
- `slug`: Required, unique, lowercase with hyphens only
- `parentId`: Optional, must reference existing category (max 3 levels deep)

**State Transitions**: N/A (static entity)

### Product

Fashion item with base attributes; variants hold SKU/price/inventory.

```prisma
model Product {
  id           String           @id @default(cuid())
  name         String           @db.VarChar(200)
  slug         String           @unique @db.VarChar(200)
  description  String           @db.Text
  categoryId   String
  category     Category         @relation(fields: [categoryId], references: [id])
  fitType      FitType          @default(REGULAR)
  material     String?          @db.VarChar(200)
  careInstructions String?      @db.Text
  images       ProductImage[]
  variants     ProductVariant[]
  reviews      Review[]
  tags         String[]         @default([])
  isFeatured   Boolean          @default(false)
  isActive     Boolean          @default(true)
  publishedAt  DateTime?
  createdAt    DateTime         @default(now())
  updatedAt    DateTime         @updatedAt

  @@index([categoryId])
  @@index([slug])
  @@index([isActive, publishedAt])
}

enum FitType {
  SLIM
  REGULAR
  RELAXED
}

model ProductImage {
  id        String  @id @default(cuid())
  productId String
  product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)
  url       String  @db.VarChar(500)
  alt       String? @db.VarChar(200)
  sortOrder Int     @default(0)
  isPrimary Boolean @default(false)

  @@index([productId])
}
```

**Validation Rules**:
- `name`: Required, 1-200 characters
- `slug`: Required, unique, auto-generated from name
- `description`: Required, minimum 50 characters
- `categoryId`: Required, must reference active category
- `images`: At least 1 image required for published products

### ProductVariant

Specific size/color combination with individual SKU, price, and inventory.

```prisma
model ProductVariant {
  id           String      @id @default(cuid())
  productId    String
  product      Product     @relation(fields: [productId], references: [id], onDelete: Cascade)
  sku          String      @unique @db.VarChar(50)
  size         String      @db.VarChar(20)
  color        String      @db.VarChar(50)
  colorHex     String?     @db.VarChar(7)
  priceBase    Int         // PKR, no decimals
  priceSale    Int?        // PKR, sale price if active
  inventory    Int         @default(0)
  lowStockThreshold Int    @default(5)
  weight       Int?        // grams, for shipping
  isActive     Boolean     @default(true)
  cartItems    CartItem[]
  orderItems   OrderItem[]
  createdAt    DateTime    @default(now())
  updatedAt    DateTime    @updatedAt

  @@unique([productId, size, color])
  @@index([productId])
  @@index([sku])
  @@index([inventory])
}
```

**Validation Rules**:
- `sku`: Required, unique, alphanumeric with hyphens
- `size`: Required, from predefined list (XS, S, M, L, XL, XXL, or numeric)
- `color`: Required, human-readable name
- `priceBase`: Required, positive integer (PKR)
- `priceSale`: Optional, must be less than priceBase if set
- `inventory`: Non-negative integer

### SizeChart

Category-specific measurement guide.

```prisma
model SizeChart {
  id         String   @id @default(cuid())
  categoryId String   @unique
  category   Category @relation(fields: [categoryId], references: [id])
  unit       SizeUnit @default(CM)
  measurements Json   // Array of { size, chest, waist, hip, length, sleeve }
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
}

enum SizeUnit {
  CM
  INCHES
}
```

**Measurements JSON Structure**:
```json
[
  { "size": "S", "chest": 96, "waist": 80, "hip": 98, "length": 68, "sleeve": 62 },
  { "size": "M", "chest": 100, "waist": 84, "hip": 102, "length": 70, "sleeve": 64 },
  { "size": "L", "chest": 104, "waist": 88, "hip": 106, "length": 72, "sleeve": 66 }
]
```

### Customer

Registered user with profile, addresses, and orders.

```prisma
model Customer {
  id              String    @id @default(cuid())
  email           String    @unique @db.VarChar(255)
  emailVerified   DateTime?
  passwordHash    String?   @db.VarChar(255)
  name            String    @db.VarChar(100)
  phone           String?   @db.VarChar(20)
  phoneVerified   Boolean   @default(false)
  avatar          String?   @db.VarChar(500)
  addresses       Address[]
  orders          Order[]
  cart            Cart?
  wishlist        WishlistItem[]
  reviews         Review[]
  conversations   ChatConversation[]
  preferences     Json?     // { currency, notifications, marketing }
  provider        AuthProvider?
  providerId      String?
  lastLoginAt     DateTime?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  @@index([email])
  @@index([phone])
}

enum AuthProvider {
  GOOGLE
  APPLE
  CREDENTIALS
}

model Address {
  id           String   @id @default(cuid())
  customerId   String
  customer     Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)
  label        String   @default("Home") @db.VarChar(50)
  name         String   @db.VarChar(100)
  phone        String   @db.VarChar(20)
  street       String   @db.VarChar(500)
  city         String   @db.VarChar(100)
  province     String   @db.VarChar(100)
  postalCode   String?  @db.VarChar(20)
  isDefault    Boolean  @default(false)
  orders       Order[]
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  @@index([customerId])
}

model WishlistItem {
  id         String   @id @default(cuid())
  customerId String
  customer   Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)
  productId  String
  createdAt  DateTime @default(now())

  @@unique([customerId, productId])
  @@index([customerId])
}
```

**Validation Rules**:
- `email`: Required, valid email format, unique
- `passwordHash`: Required for credentials auth, bcrypt hash
- `name`: Required, 1-100 characters
- `phone`: Pakistan format (+92 3XX XXXXXXX)

### Cart

Temporary collection of items; one per customer or session.

```prisma
model Cart {
  id          String     @id @default(cuid())
  customerId  String?    @unique
  customer    Customer?  @relation(fields: [customerId], references: [id], onDelete: Cascade)
  sessionId   String?    @unique @db.VarChar(100) // For guest carts
  items       CartItem[]
  expiresAt   DateTime?  // Guest carts expire after 7 days
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt

  @@index([sessionId])
}

model CartItem {
  id        String         @id @default(cuid())
  cartId    String
  cart      Cart           @relation(fields: [cartId], references: [id], onDelete: Cascade)
  variantId String
  variant   ProductVariant @relation(fields: [variantId], references: [id])
  quantity  Int            @default(1)
  createdAt DateTime       @default(now())
  updatedAt DateTime       @updatedAt

  @@unique([cartId, variantId])
  @@index([cartId])
}
```

**Validation Rules**:
- `quantity`: Positive integer, max 10 per item
- Either `customerId` or `sessionId` must be set (not both)

### Order

Customer purchase with lifecycle states.

```prisma
model Order {
  id              String      @id @default(cuid())
  orderNumber     String      @unique @db.VarChar(20) // GL-YYYYMMDD-XXXXX
  customerId      String?
  customer        Customer?   @relation(fields: [customerId], references: [id])
  guestEmail      String?     @db.VarChar(255)
  guestPhone      String?     @db.VarChar(20)
  status          OrderStatus @default(PENDING)
  items           OrderItem[]
  payments        Payment[]

  // Pricing (all in PKR)
  subtotal        Int
  shippingCost    Int
  discountAmount  Int         @default(0)
  taxAmount       Int         @default(0)
  total           Int
  currency        String      @default("PKR") @db.VarChar(3)

  // Shipping
  shippingAddressId String?
  shippingAddress   Address?  @relation(fields: [shippingAddressId], references: [id])
  shippingMethod    String?   @db.VarChar(50) // TCS, Leopards
  trackingNumber    String?   @db.VarChar(100)
  estimatedDelivery DateTime?

  // Discount
  discountCodeId  String?
  discountCode    DiscountCode? @relation(fields: [discountCodeId], references: [id])

  // Notes
  customerNote    String?     @db.Text
  adminNote       String?     @db.Text

  // Timestamps
  confirmedAt     DateTime?
  shippedAt       DateTime?
  deliveredAt     DateTime?
  cancelledAt     DateTime?
  createdAt       DateTime    @default(now())
  updatedAt       DateTime    @updatedAt

  @@index([customerId])
  @@index([orderNumber])
  @@index([status])
  @@index([createdAt])
}

enum OrderStatus {
  PENDING
  CONFIRMED
  PROCESSING
  SHIPPED
  OUT_FOR_DELIVERY
  DELIVERED
  CANCELLED
  RETURNED
}

model OrderItem {
  id           String         @id @default(cuid())
  orderId      String
  order        Order          @relation(fields: [orderId], references: [id], onDelete: Cascade)
  variantId    String
  variant      ProductVariant @relation(fields: [variantId], references: [id])
  productName  String         @db.VarChar(200) // Snapshot at order time
  variantName  String         @db.VarChar(100) // "Size M, Black"
  quantity     Int
  unitPrice    Int            // PKR at order time
  totalPrice   Int            // quantity * unitPrice
  createdAt    DateTime       @default(now())

  @@index([orderId])
}
```

**Order State Transitions**:
```
PENDING → CONFIRMED → PROCESSING → SHIPPED → OUT_FOR_DELIVERY → DELIVERED
    │         │           │            │              │
    └─────────┴───────────┴────────────┴──────────────┴──────→ CANCELLED
                                                               RETURNED (from DELIVERED only)
```

**Validation Rules**:
- `orderNumber`: Auto-generated, format GL-YYYYMMDD-XXXXX
- `total`: Must equal subtotal + shippingCost - discountAmount + taxAmount
- Status transitions enforced by application logic

### Payment

Payment attempts and confirmations.

```prisma
model Payment {
  id              String        @id @default(cuid())
  orderId         String
  order           Order         @relation(fields: [orderId], references: [id])
  method          PaymentMethod
  status          PaymentStatus @default(PENDING)
  amount          Int           // PKR
  transactionId   String?       @db.VarChar(100) // Gateway reference
  gatewayResponse Json?         // Raw response for debugging
  paidAt          DateTime?
  failedAt        DateTime?
  failureReason   String?       @db.Text
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  @@index([orderId])
  @@index([transactionId])
}

enum PaymentMethod {
  JAZZCASH
  EASYPAISA
  BANK_TRANSFER
  CARD
  COD
}

enum PaymentStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
  REFUNDED
}
```

### DiscountCode

Promotional codes with rules and limits.

```prisma
model DiscountCode {
  id              String       @id @default(cuid())
  code            String       @unique @db.VarChar(50)
  description     String?      @db.Text
  type            DiscountType
  value           Int          // Percentage (0-100) or fixed amount (PKR)
  minOrderAmount  Int?         // Minimum order to apply
  maxDiscount     Int?         // Cap for percentage discounts
  usageLimit      Int?         // Total uses allowed
  usageCount      Int          @default(0)
  perCustomerLimit Int?        // Uses per customer
  applicableCategories String[] @default([]) // Empty = all categories
  startsAt        DateTime
  expiresAt       DateTime
  isActive        Boolean      @default(true)
  orders          Order[]
  createdAt       DateTime     @default(now())
  updatedAt       DateTime     @updatedAt

  @@index([code])
  @@index([isActive, startsAt, expiresAt])
}

enum DiscountType {
  PERCENTAGE
  FIXED_AMOUNT
}
```

**Validation Rules**:
- `code`: Uppercase alphanumeric, unique
- `value`: 1-100 for percentage, positive integer for fixed
- `expiresAt`: Must be after `startsAt`
- Usage validation at checkout time

### Banner

Promotional display element with scheduling.

```prisma
model Banner {
  id          String   @id @default(cuid())
  title       String   @db.VarChar(200)
  subtitle    String?  @db.VarChar(300)
  imageUrl    String   @db.VarChar(500)
  mobileImageUrl String? @db.VarChar(500)
  linkUrl     String?  @db.VarChar(500)
  linkText    String?  @db.VarChar(50)
  position    BannerPosition @default(HERO)
  sortOrder   Int      @default(0)
  startsAt    DateTime
  expiresAt   DateTime?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([isActive, startsAt, expiresAt])
  @@index([position])
}

enum BannerPosition {
  HERO
  CATEGORY
  SIDEBAR
  POPUP
}
```

### Review

Product reviews from verified purchasers.

```prisma
model Review {
  id          String   @id @default(cuid())
  productId   String
  product     Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  customerId  String
  customer    Customer @relation(fields: [customerId], references: [id])
  rating      Int      // 1-5
  title       String?  @db.VarChar(200)
  content     String   @db.Text
  isVerified  Boolean  @default(false) // Has purchased this product
  isApproved  Boolean  @default(false) // Admin moderation
  helpfulCount Int     @default(0)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@unique([productId, customerId])
  @@index([productId, isApproved])
  @@index([customerId])
}
```

**Validation Rules**:
- `rating`: Integer 1-5
- `content`: Required, 10-2000 characters
- One review per customer per product

### AdminUser

Staff member with role-based permissions.

```prisma
model AdminUser {
  id            String    @id @default(cuid())
  email         String    @unique @db.VarChar(255)
  passwordHash  String    @db.VarChar(255)
  name          String    @db.VarChar(100)
  role          AdminRole @default(ORDER_MANAGER)
  twoFactorSecret String? @db.VarChar(100)
  twoFactorEnabled Boolean @default(false)
  lastLoginAt   DateTime?
  isActive      Boolean   @default(true)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  @@index([email])
}

enum AdminRole {
  SUPER_ADMIN
  PRODUCT_MANAGER
  ORDER_MANAGER
}
```

**Role Permissions**:
| Permission | Super Admin | Product Manager | Order Manager |
|------------|-------------|-----------------|---------------|
| View Dashboard | ✅ | ✅ | ✅ |
| Manage Products | ✅ | ✅ | ❌ |
| Manage Inventory | ✅ | ✅ | ❌ |
| Manage Orders | ✅ | ❌ | ✅ |
| Manage Banners | ✅ | ✅ | ❌ |
| Manage Discounts | ✅ | ✅ | ❌ |
| Manage Admins | ✅ | ❌ | ❌ |
| View Reports | ✅ | ✅ | ✅ |

### ChatConversation

Customer-chatbot interaction record.

```prisma
model ChatConversation {
  id           String    @id @default(cuid())
  customerId   String?
  customer     Customer? @relation(fields: [customerId], references: [id])
  sessionId    String?   @db.VarChar(100) // For anonymous chats
  messages     Json      // Array of { role, content, timestamp, toolCalls? }
  status       ChatStatus @default(ACTIVE)
  intent       String?   @db.VarChar(100) // Detected primary intent
  resolution   String?   @db.VarChar(100) // How it was resolved
  escalatedAt  DateTime? // When transferred to WhatsApp
  rating       Int?      // 1-5 customer rating
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt

  @@index([customerId])
  @@index([sessionId])
  @@index([createdAt])
}

enum ChatStatus {
  ACTIVE
  RESOLVED
  ESCALATED
  ABANDONED
}
```

**Messages JSON Structure**:
```json
[
  { "role": "user", "content": "What size should I get?", "timestamp": "2025-12-21T10:00:00Z" },
  { "role": "assistant", "content": "I can help with sizing...", "timestamp": "2025-12-21T10:00:01Z" },
  { "role": "assistant", "content": null, "toolCalls": [{ "name": "getSizeRecommendation", "args": {...} }], "timestamp": "2025-12-21T10:00:02Z" }
]
```

## Indexes Summary

Critical indexes for query performance:

```sql
-- Product search
CREATE INDEX idx_products_search ON products USING GIN (to_tsvector('english', name || ' ' || description));
CREATE INDEX idx_products_category ON products(category_id) WHERE is_active = true;

-- Inventory alerts
CREATE INDEX idx_variants_low_stock ON product_variants(inventory) WHERE inventory <= low_stock_threshold;

-- Order management
CREATE INDEX idx_orders_status_date ON orders(status, created_at DESC);
CREATE INDEX idx_orders_customer ON orders(customer_id, created_at DESC);

-- Active banners
CREATE INDEX idx_banners_active ON banners(position, sort_order) WHERE is_active = true AND starts_at <= NOW() AND (expires_at IS NULL OR expires_at > NOW());
```

## Data Volume Estimates

| Entity | Initial | 6 Months | 1 Year |
|--------|---------|----------|--------|
| Products | 500 | 2,000 | 5,000 |
| ProductVariants | 2,500 | 10,000 | 25,000 |
| Customers | 0 | 10,000 | 50,000 |
| Orders | 0 | 30,000 | 150,000 |
| Reviews | 0 | 5,000 | 25,000 |
| ChatConversations | 0 | 20,000 | 100,000 |
