import { prisma } from "@/lib/db";
import {
  getPagination,
  createPaginatedResponse,
  buildPriceFilter,
} from "@/lib/db/utils";

import type { PaginatedResponse } from "@/lib/db/utils";
import type { Prisma } from "@prisma/client";

/**
 * Product list item type (for listings)
 */
export interface ProductListItem {
  id: string;
  name: string;
  slug: string;
  categorySlug: string;
  categoryName: string;
  image: string | null;
  minPrice: number;
  maxPrice: number;
  salePrice: number | null;
  fitType: string;
  isFeatured: boolean;
  hasVariants: boolean;
  colors: string[];
  sizes: string[];
}

/**
 * Product query filters
 */
export interface ProductFilters {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sizes?: string[];
  colors?: string[];
  fit?: string;
  inStock?: boolean;
  featured?: boolean;
}

/**
 * Product sort options
 */
export type ProductSortBy = "price" | "name" | "createdAt" | "bestselling";

/**
 * Get products with filters and pagination
 */
export async function getProducts(
  filters: ProductFilters,
  pagination: { page?: number; limit?: number },
  sortBy: ProductSortBy = "createdAt",
  sortOrder: "asc" | "desc" = "desc"
): Promise<PaginatedResponse<ProductListItem>> {
  const { skip, take, page, limit } = getPagination(pagination);

  // Build where clause
  const where: Prisma.ProductWhereInput = {
    isActive: true,
    publishedAt: { not: null },
  };

  // Category filter
  if (filters.category) {
    where.category = { slug: filters.category };
  }

  // Search filter
  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search } },
      { description: { contains: filters.search } },
    ];
  }

  // Featured filter
  if (filters.featured !== undefined) {
    where.isFeatured = filters.featured;
  }

  // Fit type filter
  if (filters.fit) {
    where.fitType = filters.fit;
  }

  // Variant-based filters (sizes, colors, price, inStock)
  const variantFilters: Prisma.ProductVariantWhereInput = { isActive: true };

  if (filters.sizes?.length) {
    variantFilters.size = { in: filters.sizes };
  }

  if (filters.colors?.length) {
    variantFilters.color = { in: filters.colors };
  }

  const priceFilter = buildPriceFilter(filters.minPrice, filters.maxPrice);
  if (priceFilter) {
    variantFilters.priceBase = priceFilter;
  }

  if (filters.inStock) {
    variantFilters.inventory = { gt: 0 };
  }

  // Only add variant filter if we have conditions
  if (Object.keys(variantFilters).length > 1) {
    where.variants = { some: variantFilters };
  }

  // Build orderBy
  let orderBy: Prisma.ProductOrderByWithRelationInput;
  switch (sortBy) {
    case "price":
      // Sort by minimum price requires aggregation, fallback to name
      orderBy = { name: sortOrder };
      break;
    case "name":
      orderBy = { name: sortOrder };
      break;
    case "createdAt":
    default:
      orderBy = { createdAt: sortOrder };
      break;
  }

  // Execute queries in parallel
  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        category: { select: { name: true, slug: true } },
        images: {
          where: { isPrimary: true },
          take: 1,
          select: { url: true, alt: true },
        },
        variants: {
          where: { isActive: true },
          select: {
            priceBase: true,
            priceSale: true,
            color: true,
            size: true,
            inventory: true,
          },
        },
      },
      orderBy,
      skip,
      take,
    }),
    prisma.product.count({ where }),
  ]);

  // Transform to list items
  const items: ProductListItem[] = products.map((product) => {
    const prices = product.variants.map((v) => v.priceBase);
    const salePrices = product.variants
      .filter((v) => v.priceSale)
      .map((v) => v.priceSale!);

    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      categorySlug: product.category.slug,
      categoryName: product.category.name,
      image: product.images[0]?.url ?? null,
      minPrice: Math.min(...prices),
      maxPrice: Math.max(...prices),
      salePrice: salePrices.length > 0 ? Math.min(...salePrices) : null,
      fitType: product.fitType,
      isFeatured: product.isFeatured,
      hasVariants: product.variants.length > 1,
      colors: [...new Set(product.variants.map((v) => v.color))],
      sizes: [...new Set(product.variants.map((v) => v.size))],
    };
  });

  return createPaginatedResponse(items, total, page, limit);
}

/**
 * Get a single product by slug with full details
 */
export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: {
        select: { id: true, name: true, slug: true },
      },
      images: {
        orderBy: { sortOrder: "asc" },
      },
      variants: {
        where: { isActive: true },
        orderBy: [{ size: "asc" }, { color: "asc" }],
      },
      reviews: {
        where: { isApproved: true },
        include: {
          customer: { select: { name: true, avatar: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
      _count: {
        select: {
          reviews: { where: { isApproved: true } },
        },
      },
    },
  });

  if (!product || !product.isActive) {
    return null;
  }

  // Calculate average rating
  const avgRating =
    product.reviews.length > 0
      ? product.reviews.reduce((sum, r) => sum + r.rating, 0) /
        product.reviews.length
      : 0;

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    material: product.material,
    careInstructions: product.careInstructions,
    fitType: product.fitType,
    tags: product.tags,
    isFeatured: product.isFeatured,
    category: product.category,
    images: product.images.map((img) => ({
      id: img.id,
      url: img.url,
      alt: img.alt,
      isPrimary: img.isPrimary,
    })),
    variants: product.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      size: v.size,
      color: v.color,
      colorHex: v.colorHex,
      priceBase: v.priceBase,
      priceSale: v.priceSale,
      inventory: v.inventory,
      inStock: v.inventory > 0,
    })),
    reviews: product.reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      title: r.title,
      content: r.content,
      isVerified: r.isVerified,
      customerName: r.customer.name,
      customerAvatar: r.customer.avatar,
      createdAt: r.createdAt,
    })),
    reviewCount: product._count.reviews,
    averageRating: Math.round(avgRating * 10) / 10,
  };
}

/**
 * Get featured products
 */
export async function getFeaturedProducts(limit: number = 8) {
  return getProducts({ featured: true }, { limit }, "createdAt", "desc");
}

/**
 * Get related products
 */
export async function getRelatedProducts(
  productId: string,
  categoryId: string,
  limit: number = 4
) {
  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      publishedAt: { not: null },
      categoryId,
      id: { not: productId },
    },
    include: {
      category: { select: { name: true, slug: true } },
      images: {
        where: { isPrimary: true },
        take: 1,
        select: { url: true },
      },
      variants: {
        where: { isActive: true },
        select: { priceBase: true, priceSale: true },
      },
    },
    take: limit,
    orderBy: { createdAt: "desc" },
  });

  return products.map((product) => {
    const prices = product.variants.map((v) => v.priceBase);
    const salePrices = product.variants
      .filter((v) => v.priceSale)
      .map((v) => v.priceSale!);

    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      image: product.images[0]?.url ?? null,
      minPrice: Math.min(...prices),
      salePrice: salePrices.length > 0 ? Math.min(...salePrices) : null,
    };
  });
}
