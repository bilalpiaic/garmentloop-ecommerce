import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting seed...");

  // Clean existing data (in development only)
  if (process.env.NODE_ENV !== "production") {
    console.log("🧹 Cleaning existing data...");
    await prisma.cartItem.deleteMany();
    await prisma.cart.deleteMany();
    await prisma.orderItem.deleteMany();
    await prisma.payment.deleteMany();
    await prisma.order.deleteMany();
    await prisma.review.deleteMany();
    await prisma.wishlistItem.deleteMany();
    await prisma.address.deleteMany();
    await prisma.chatConversation.deleteMany();
    await prisma.customer.deleteMany();
    await prisma.productImage.deleteMany();
    await prisma.productVariant.deleteMany();
    await prisma.product.deleteMany();
    await prisma.sizeChart.deleteMany();
    await prisma.category.deleteMany();
    await prisma.banner.deleteMany();
    await prisma.discountCode.deleteMany();
    await prisma.adminUser.deleteMany();
  }

  // Create Categories
  console.log("📁 Creating categories...");
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: "Jackets",
        slug: "jackets",
        description: "Stay warm and stylish with our collection of jackets",
        sortOrder: 1,
        isActive: true,
      },
    }),
    prisma.category.create({
      data: {
        name: "Hoodies",
        slug: "hoodies",
        description: "Comfortable and trendy hoodies for everyday wear",
        sortOrder: 2,
        isActive: true,
      },
    }),
    prisma.category.create({
      data: {
        name: "Sweatshirts",
        slug: "sweatshirts",
        description: "Classic sweatshirts for a casual look",
        sortOrder: 3,
        isActive: true,
      },
    }),
    prisma.category.create({
      data: {
        name: "T-Shirts",
        slug: "t-shirts",
        description: "Essential t-shirts for your wardrobe",
        sortOrder: 4,
        isActive: true,
      },
    }),
    prisma.category.create({
      data: {
        name: "Accessories",
        slug: "accessories",
        description: "Complete your look with our accessories",
        sortOrder: 5,
        isActive: true,
      },
    }),
  ]);

  // Create Size Charts
  console.log("📏 Creating size charts...");
  const sizeChartData = JSON.stringify({
    S: { chest: 96, waist: 80, hip: 98, length: 68, sleeve: 62 },
    M: { chest: 100, waist: 84, hip: 102, length: 70, sleeve: 64 },
    L: { chest: 104, waist: 88, hip: 106, length: 72, sleeve: 66 },
    XL: { chest: 108, waist: 92, hip: 110, length: 74, sleeve: 68 },
    XXL: { chest: 112, waist: 96, hip: 114, length: 76, sleeve: 70 },
  });
  await Promise.all(
    categories.slice(0, 4).map((category) =>
      prisma.sizeChart.create({
        data: {
          categoryId: category.id,
          unit: "CM",
          measurements: sizeChartData,
        },
      })
    )
  );

  // Create Products with Variants
  console.log("👕 Creating products...");
  const jacketsCategory = categories.find((c) => c.slug === "jackets")!;
  const hoodiesCategory = categories.find((c) => c.slug === "hoodies")!;

  // Sample Jacket
  const _winterJacket = await prisma.product.create({
    data: {
      name: "Premium Winter Puffer Jacket",
      slug: "premium-winter-puffer-jacket",
      description:
        "Stay warm this winter with our premium puffer jacket. Features a water-resistant outer shell, warm synthetic fill, and a comfortable fleece-lined interior. Perfect for the cold Pakistani winters.",
      categoryId: jacketsCategory.id,
      fitType: "REGULAR",
      material: "100% Polyester with synthetic fill",
      careInstructions: "Machine wash cold. Tumble dry low. Do not iron.",
      tags: JSON.stringify(["winter", "puffer", "warm", "bestseller"]),
      isFeatured: true,
      isActive: true,
      publishedAt: new Date(),
      images: {
        create: [
          {
            url: "https://images.unsplash.com/photo-1544923246-77307dd628b7?w=800",
            alt: "Premium Winter Puffer Jacket - Front View",
            sortOrder: 0,
            isPrimary: true,
          },
          {
            url: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800",
            alt: "Premium Winter Puffer Jacket - Side View",
            sortOrder: 1,
            isPrimary: false,
          },
        ],
      },
      variants: {
        create: [
          { sku: "PWJ-BLK-S", size: "S", color: "Black", colorHex: "#000000", priceBase: 7999, inventory: 15, lowStockThreshold: 5 },
          { sku: "PWJ-BLK-M", size: "M", color: "Black", colorHex: "#000000", priceBase: 7999, inventory: 20, lowStockThreshold: 5 },
          { sku: "PWJ-BLK-L", size: "L", color: "Black", colorHex: "#000000", priceBase: 7999, inventory: 18, lowStockThreshold: 5 },
          { sku: "PWJ-BLK-XL", size: "XL", color: "Black", colorHex: "#000000", priceBase: 7999, inventory: 12, lowStockThreshold: 5 },
          { sku: "PWJ-NVY-S", size: "S", color: "Navy", colorHex: "#000080", priceBase: 7999, inventory: 10, lowStockThreshold: 5 },
          { sku: "PWJ-NVY-M", size: "M", color: "Navy", colorHex: "#000080", priceBase: 7999, inventory: 15, lowStockThreshold: 5 },
          { sku: "PWJ-NVY-L", size: "L", color: "Navy", colorHex: "#000080", priceBase: 7999, inventory: 12, lowStockThreshold: 5 },
        ],
      },
    },
  });

  // Sample Hoodie
  const _classicHoodie = await prisma.product.create({
    data: {
      name: "Classic Pullover Hoodie",
      slug: "classic-pullover-hoodie",
      description:
        "Our classic pullover hoodie combines comfort with style. Made from premium cotton blend fabric with a soft fleece interior. Features a kangaroo pocket and adjustable drawstring hood.",
      categoryId: hoodiesCategory.id,
      fitType: "REGULAR",
      material: "80% Cotton, 20% Polyester",
      careInstructions: "Machine wash warm. Tumble dry medium.",
      tags: JSON.stringify(["classic", "comfortable", "everyday"]),
      isFeatured: true,
      isActive: true,
      publishedAt: new Date(),
      images: {
        create: [
          {
            url: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800",
            alt: "Classic Pullover Hoodie - Front View",
            sortOrder: 0,
            isPrimary: true,
          },
        ],
      },
      variants: {
        create: [
          { sku: "CPH-GRY-S", size: "S", color: "Heather Grey", colorHex: "#9CA3AF", priceBase: 3499, priceSale: 2999, inventory: 25, lowStockThreshold: 5 },
          { sku: "CPH-GRY-M", size: "M", color: "Heather Grey", colorHex: "#9CA3AF", priceBase: 3499, priceSale: 2999, inventory: 30, lowStockThreshold: 5 },
          { sku: "CPH-GRY-L", size: "L", color: "Heather Grey", colorHex: "#9CA3AF", priceBase: 3499, priceSale: 2999, inventory: 28, lowStockThreshold: 5 },
          { sku: "CPH-BLK-S", size: "S", color: "Black", colorHex: "#000000", priceBase: 3499, inventory: 20, lowStockThreshold: 5 },
          { sku: "CPH-BLK-M", size: "M", color: "Black", colorHex: "#000000", priceBase: 3499, inventory: 22, lowStockThreshold: 5 },
          { sku: "CPH-BLK-L", size: "L", color: "Black", colorHex: "#000000", priceBase: 3499, inventory: 18, lowStockThreshold: 5 },
        ],
      },
    },
  });

  // Create Banners
  console.log("🖼️ Creating banners...");
  await prisma.banner.createMany({
    data: [
      {
        title: "Winter Collection 2025",
        subtitle: "Stay warm in style with our latest arrivals",
        imageUrl: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1920",
        linkUrl: "/categories/jackets",
        linkText: "Shop Now",
        position: "HERO",
        sortOrder: 1,
        startsAt: new Date(),
        isActive: true,
      },
      {
        title: "Hoodies Sale",
        subtitle: "Up to 20% off on selected hoodies",
        imageUrl: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=1920",
        linkUrl: "/categories/hoodies",
        linkText: "Shop Sale",
        position: "HERO",
        sortOrder: 2,
        startsAt: new Date(),
        isActive: true,
      },
    ],
  });

  // Create Discount Codes
  console.log("🎟️ Creating discount codes...");
  await prisma.discountCode.createMany({
    data: [
      {
        code: "WELCOME10",
        description: "10% off for new customers",
        type: "PERCENTAGE",
        value: 10,
        minOrderAmount: 2000,
        usageLimit: 1000,
        perCustomerLimit: 1,
        startsAt: new Date(),
        expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
        isActive: true,
      },
      {
        code: "WINTER25",
        description: "25% off on jackets",
        type: "PERCENTAGE",
        value: 25,
        maxDiscount: 2000,
        applicableCategories: JSON.stringify(["jackets"]),
        startsAt: new Date(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        isActive: true,
      },
    ],
  });

  // Create Admin User
  console.log("👤 Creating admin user...");
  const adminPasswordHash = await bcrypt.hash("Admin123!", 12);
  await prisma.adminUser.create({
    data: {
      email: "admin@garmentloop.pk",
      passwordHash: adminPasswordHash,
      name: "Admin User",
      role: "SUPER_ADMIN",
      isActive: true,
    },
  });

  // Create sample customer
  console.log("👤 Creating sample customer...");
  const customerPasswordHash = await bcrypt.hash("Customer123!", 12);
  await prisma.customer.create({
    data: {
      email: "customer@example.com",
      passwordHash: customerPasswordHash,
      name: "Test Customer",
      phone: "+923001234567",
      emailVerified: new Date(),
      provider: "CREDENTIALS",
    },
  });

  console.log("✅ Seed completed successfully!");
  console.log(`
📊 Summary:
- ${categories.length} categories created
- 2 products with variants created
- 2 banners created
- 2 discount codes created
- 1 admin user created (admin@garmentloop.pk / Admin123!)
- 1 test customer created (customer@example.com / Customer123!)
  `);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
