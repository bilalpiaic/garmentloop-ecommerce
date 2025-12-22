import { z } from "zod";

/**
 * Common validation schemas used across the application
 */

// Pagination
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
});

// Sort order
export const sortOrderSchema = z.enum(["asc", "desc"]).default("desc");

// CUID (Prisma default ID format)
export const cuidSchema = z.string().cuid();

// Slug
export const slugSchema = z
  .string()
  .min(1)
  .max(200)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid slug format");

// Email
export const emailSchema = z.string().email().max(255).toLowerCase().trim();

// Password
export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(100, "Password must be less than 100 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[0-9]/, "Password must contain at least one number");

// Pakistan phone number
export const pakistanPhoneSchema = z
  .string()
  .transform((val) => val.replace(/[\s-]/g, ""))
  .refine(
    (val) => /^(\+92|0)?3[0-9]{9}$/.test(val),
    "Invalid Pakistan phone number. Use format: 03XX XXXXXXX or +92 3XX XXXXXXX"
  );

// Price (PKR, positive integer)
export const priceSchema = z.coerce
  .number()
  .int()
  .nonnegative("Price must be non-negative");

// Quantity
export const quantitySchema = z.coerce
  .number()
  .int()
  .min(1, "Quantity must be at least 1")
  .max(10, "Maximum quantity is 10");

// Rating (1-5)
export const ratingSchema = z.coerce
  .number()
  .int()
  .min(1, "Rating must be at least 1")
  .max(5, "Rating must be at most 5");

// Date
export const dateSchema = z.coerce.date();

// Optional date range
export const dateRangeSchema = z.object({
  from: dateSchema.optional(),
  to: dateSchema.optional(),
});

// Search query
export const searchQuerySchema = z.string().max(200).trim().optional();

// URL
export const urlSchema = z.string().url().max(500);

// Optional URL
export const optionalUrlSchema = urlSchema.optional().or(z.literal(""));

// Name
export const nameSchema = z
  .string()
  .min(1, "Name is required")
  .max(100, "Name must be less than 100 characters")
  .trim();

// Description
export const descriptionSchema = z
  .string()
  .min(10, "Description must be at least 10 characters")
  .max(5000, "Description must be less than 5000 characters")
  .trim();

// Short description
export const shortDescriptionSchema = z
  .string()
  .max(300, "Description must be less than 300 characters")
  .trim()
  .optional();

// Color hex
export const colorHexSchema = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, "Invalid hex color format")
  .optional();

// Size
export const sizeSchema = z.enum([
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "XXXL",
  // Numeric sizes
  "28",
  "30",
  "32",
  "34",
  "36",
  "38",
  "40",
  "42",
]);

// Fit type
export const fitTypeSchema = z.enum(["SLIM", "REGULAR", "RELAXED"]);

// Order status
export const orderStatusSchema = z.enum([
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
]);

// Payment method
export const paymentMethodSchema = z.enum([
  "JAZZCASH",
  "EASYPAISA",
  "BANK_TRANSFER",
  "CARD",
  "COD",
]);

// Payment status
export const paymentStatusSchema = z.enum([
  "PENDING",
  "PROCESSING",
  "COMPLETED",
  "FAILED",
  "REFUNDED",
]);

// Banner position
export const bannerPositionSchema = z.enum([
  "HERO",
  "CATEGORY",
  "SIDEBAR",
  "POPUP",
]);

// Admin role
export const adminRoleSchema = z.enum([
  "SUPER_ADMIN",
  "PRODUCT_MANAGER",
  "ORDER_MANAGER",
]);

// Chat status
export const chatStatusSchema = z.enum([
  "ACTIVE",
  "RESOLVED",
  "ESCALATED",
  "ABANDONED",
]);

// Discount type
export const discountTypeSchema = z.enum(["PERCENTAGE", "FIXED_AMOUNT"]);

// Pakistan province
export const pakistanProvinceSchema = z.enum([
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Islamabad Capital Territory",
  "Azad Kashmir",
  "Gilgit-Baltistan",
]);

// Shipping provider
export const shippingProviderSchema = z.enum(["TCS", "LEOPARDS"]);
