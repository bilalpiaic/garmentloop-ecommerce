import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import {
  BannerCarousel,
  BannerCarouselSkeleton,
  ProductCard,
  ProductCardSkeleton,
} from "@/components/storefront";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/db";
import { getFeaturedProducts } from "@/lib/db/queries/products";

export const revalidate = 60; // Revalidate every minute

/**
 * Homepage - GarmentLoop Storefront
 */
export default async function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Banners */}
      <Suspense fallback={<BannerCarouselSkeleton />}>
        <HeroBanners />
      </Suspense>

      {/* Featured Products */}
      <section className="py-12">
        <div className="container-wide">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Featured Products</h2>
              <p className="mt-1 text-muted-foreground">
                Handpicked styles just for you
              </p>
            </div>
            <Link href="/products?featured=true">
              <Button variant="outline">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
          <Suspense fallback={<ProductGridSkeleton />}>
            <FeaturedProducts />
          </Suspense>
        </div>
      </section>

      {/* Categories */}
      <section className="bg-muted/30 py-12">
        <div className="container-wide">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold">Shop by Category</h2>
            <p className="mt-1 text-muted-foreground">
              Find what you&apos;re looking for
            </p>
          </div>
          <Suspense fallback={<CategoryGridSkeleton />}>
            <CategoryGrid />
          </Suspense>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="border-t py-12">
        <div className="container-wide">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <TrustBadge
              title="Free Shipping"
              description="On orders over Rs. 3,000"
              icon="🚚"
            />
            <TrustBadge
              title="Cash on Delivery"
              description="Pay when you receive"
              icon="💵"
            />
            <TrustBadge
              title="Easy Returns"
              description="7-day return policy"
              icon="↩️"
            />
            <TrustBadge
              title="Secure Payments"
              description="JazzCash & EasyPaisa"
              icon="🔒"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * Hero banners section
 */
async function HeroBanners() {
  const now = new Date();
  const banners = await prisma.banner.findMany({
    where: {
      isActive: true,
      position: "HERO",
      startsAt: { lte: now },
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      title: true,
      subtitle: true,
      imageUrl: true,
      mobileImageUrl: true,
      linkUrl: true,
      linkText: true,
    },
  });

  return <BannerCarousel banners={banners} />;
}

/**
 * Featured products section
 */
async function FeaturedProducts() {
  const result = await getFeaturedProducts(8);

  if (result.items.length === 0) {
    return (
      <div className="py-12 text-center text-muted-foreground">
        No featured products yet.
      </div>
    );
  }

  return (
    <div className="product-grid">
      {result.items.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

/**
 * Category grid section
 */
async function CategoryGrid() {
  const categories = await prisma.category.findMany({
    where: {
      isActive: true,
      parentId: null,
    },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      image: true,
      _count: {
        select: { products: { where: { isActive: true } } },
      },
    },
    take: 6,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => (
        <Link
          key={category.id}
          href={`/categories/${category.slug}`}
          className="group relative aspect-[4/3] overflow-hidden rounded-lg bg-muted"
        >
          {category.image ? <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-105"
              style={{ backgroundImage: `url(${category.image})` }}
            /> : null}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-4 left-4">
            <h3 className="text-lg font-semibold text-white">{category.name}</h3>
            <p className="text-sm text-white/80">
              {category._count.products} products
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

/**
 * Trust badge component
 */
function TrustBadge({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: string;
}) {
  return (
    <div className="flex items-center gap-4">
      <span className="text-3xl">{icon}</span>
      <div>
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

/**
 * Product grid skeleton
 */
function ProductGridSkeleton() {
  return (
    <div className="product-grid">
      {Array.from({ length: 8 }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

/**
 * Category grid skeleton
 */
function CategoryGridSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="aspect-[4/3] skeleton rounded-lg" />
      ))}
    </div>
  );
}
