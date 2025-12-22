import { z } from "zod";

import {
  cuidSchema,
  descriptionSchema,
  fitTypeSchema,
  nameSchema,
  optionalUrlSchema,
  paginationSchema,
  priceSchema,
  searchQuerySchema,
  shortDescriptionSchema,
  sizeSchema,
  slugSchema,
  sortOrderSchema,
} from "./common";

/**
 * Product-related validation schemas
 */

// Product listing query params
export const productListQuerySchema = paginationSchema.extend({
  category: slugSchema.optional(),
  search: searchQuerySchema,
  minPrice: priceSchema.optional(),
  maxPrice: priceSchema.optional(),
  sizes: z
    .string()
    .transform((v) => v.split(","))
    .pipe(z.array(sizeSchema))
    .optional(),
  colors: z
    .string()
    .transform((v) => v.split(","))
    .optional(),
  fit: fitTypeSchema.optional(),
  inStock: z.coerce.boolean().optional(),
  featured: z.coerce.boolean().optional(),
  sortBy: z
    .enum(["price", "name", "createdAt", "bestselling"])
    .default("createdAt"),
  sortOrder: sortOrderSchema,
});

// Product search query
export const productSearchQuerySchema = z.object({
  q: z.string().min(1).max(200),
  limit: z.coerce.number().int().min(1).max(20).default(10),
});

// Product image input
export const productImageInputSchema = z.object({
  url: z.string().url().max(500),
  alt: z.string().max(200).optional(),
  isPrimary: z.boolean().default(false),
});

// Product variant input
export const productVariantInputSchema = z.object({
  sku: z
    .string()
    .min(1)
    .max(50)
    .regex(/^[A-Za-z0-9-]+$/, "SKU must be alphanumeric with hyphens"),
  size: sizeSchema,
  color: z.string().min(1).max(50),
  colorHex: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .optional(),
  priceBase: priceSchema.refine((v) => v > 0, "Price must be greater than 0"),
  priceSale: priceSchema.optional(),
  inventory: z.coerce.number().int().nonnegative().default(0),
  lowStockThreshold: z.coerce.number().int().nonnegative().default(5),
  weight: z.coerce.number().int().positive().optional(),
  isActive: z.boolean().default(true),
});

// Create product input
export const createProductInputSchema = z.object({
  name: nameSchema.max(200),
  description: descriptionSchema,
  categoryId: cuidSchema,
  fitType: fitTypeSchema.default("REGULAR"),
  material: z.string().max(200).optional(),
  careInstructions: z.string().max(2000).optional(),
  images: z.array(productImageInputSchema).min(1, "At least one image required"),
  variants: z.array(productVariantInputSchema).min(1, "At least one variant required"),
  tags: z.array(z.string().max(50)).max(10).default([]),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

// Update product input
export const updateProductInputSchema = createProductInputSchema.partial();

// Product params (for single product routes)
export const productParamsSchema = z.object({
  slug: slugSchema,
});

// Category-related schemas
export const categoryListQuerySchema = z.object({
  parentId: cuidSchema.optional(),
  active: z.coerce.boolean().optional(),
});

export const createCategoryInputSchema = z.object({
  name: nameSchema.max(100),
  slug: slugSchema.max(100).optional(),
  description: shortDescriptionSchema,
  image: optionalUrlSchema,
  parentId: cuidSchema.optional(),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const updateCategoryInputSchema = createCategoryInputSchema.partial();

// Size chart input
export const sizeChartMeasurementSchema = z.object({
  size: sizeSchema,
  chest: z.number().positive().optional(),
  waist: z.number().positive().optional(),
  hip: z.number().positive().optional(),
  length: z.number().positive().optional(),
  sleeve: z.number().positive().optional(),
});

export const sizeChartInputSchema = z.object({
  unit: z.enum(["CM", "INCHES"]).default("CM"),
  measurements: z.array(sizeChartMeasurementSchema).min(1),
});

// Banner schemas
export const bannerListQuerySchema = z.object({
  position: z.enum(["HERO", "CATEGORY", "SIDEBAR", "POPUP"]).optional(),
  active: z.coerce.boolean().optional(),
});

export const createBannerInputSchema = z.object({
  title: z.string().min(1).max(200),
  subtitle: z.string().max(300).optional(),
  imageUrl: z.string().url().max(500),
  mobileImageUrl: optionalUrlSchema,
  linkUrl: optionalUrlSchema,
  linkText: z.string().max(50).optional(),
  position: z.enum(["HERO", "CATEGORY", "SIDEBAR", "POPUP"]).default("HERO"),
  sortOrder: z.coerce.number().int().default(0),
  startsAt: z.coerce.date(),
  expiresAt: z.coerce.date().optional(),
  isActive: z.boolean().default(true),
});

export const updateBannerInputSchema = createBannerInputSchema.partial();

// Review schemas
export const createReviewInputSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().max(200).optional(),
  content: z.string().min(10).max(2000),
});

export const reviewListQuerySchema = paginationSchema.extend({
  sortBy: z.enum(["createdAt", "rating", "helpful"]).default("createdAt"),
  sortOrder: sortOrderSchema,
  rating: z.coerce.number().int().min(1).max(5).optional(),
});
