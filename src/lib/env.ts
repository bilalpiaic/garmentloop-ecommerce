import { z } from "zod";

/**
 * Server-side environment variables schema
 * These are only available on the server
 */
const serverEnvSchema = z.object({
  // Database
  DATABASE_URL: z.string().url(),

  // Redis
  REDIS_URL: z.string().url().optional(),

  // NextAuth
  NEXTAUTH_URL: z.string().url(),
  NEXTAUTH_SECRET: z.string().min(32),

  // OAuth Providers
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  APPLE_CLIENT_ID: z.string().optional(),
  APPLE_CLIENT_SECRET: z.string().optional(),

  // Gemini AI
  GEMINI_API_KEY: z.string().optional(),

  // Payment Gateways - JazzCash
  JAZZCASH_MERCHANT_ID: z.string().optional(),
  JAZZCASH_PASSWORD: z.string().optional(),
  JAZZCASH_INTEGRITY_SALT: z.string().optional(),
  JAZZCASH_SANDBOX_URL: z.string().url().optional(),

  // Payment Gateways - EasyPaisa
  EASYPAISA_STORE_ID: z.string().optional(),
  EASYPAISA_STORE_PASSWORD: z.string().optional(),
  EASYPAISA_SANDBOX_URL: z.string().url().optional(),

  // Shipping - TCS
  TCS_API_KEY: z.string().optional(),
  TCS_API_URL: z.string().url().optional(),

  // Shipping - Leopards
  LEOPARDS_API_KEY: z.string().optional(),
  LEOPARDS_API_URL: z.string().url().optional(),

  // WhatsApp Business
  WHATSAPP_BUSINESS_PHONE: z.string().optional(),

  // Cloudinary
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),

  // Email
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().optional(),
  EMAIL_SERVER: z.string().optional(),

  // Monitoring
  SENTRY_DSN: z.string().url().optional(),

  // Feature Flags
  ENABLE_CHATBOT: z.string().transform((v) => v === "true").optional(),
  ENABLE_REVIEWS: z.string().transform((v) => v === "true").optional(),
  ENABLE_WISHLIST: z.string().transform((v) => v === "true").optional(),

  // Node environment
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
});

/**
 * Client-side environment variables schema
 * These are exposed to the browser (prefixed with NEXT_PUBLIC_)
 */
const clientEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url(),
  NEXT_PUBLIC_APP_NAME: z.string().default("GarmentLoop"),
  NEXT_PUBLIC_CURRENCY: z.string().default("PKR"),
  NEXT_PUBLIC_CURRENCY_SYMBOL: z.string().default("Rs."),
  NEXT_PUBLIC_GA_ID: z.string().optional(),
});

/**
 * Parse and validate server environment variables
 */
function getServerEnv() {
  const parsed = serverEnvSchema.safeParse(process.env);

  if (!parsed.success) {
    console.error(
      "❌ Invalid server environment variables:",
      parsed.error.flatten().fieldErrors
    );
    throw new Error("Invalid server environment variables");
  }

  return parsed.data;
}

/**
 * Parse and validate client environment variables
 */
function getClientEnv() {
  const parsed = clientEnvSchema.safeParse({
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_CURRENCY: process.env.NEXT_PUBLIC_CURRENCY,
    NEXT_PUBLIC_CURRENCY_SYMBOL: process.env.NEXT_PUBLIC_CURRENCY_SYMBOL,
    NEXT_PUBLIC_GA_ID: process.env.NEXT_PUBLIC_GA_ID,
  });

  if (!parsed.success) {
    console.error(
      "❌ Invalid client environment variables:",
      parsed.error.flatten().fieldErrors
    );
    throw new Error("Invalid client environment variables");
  }

  return parsed.data;
}

// Export typed environment variables
export const serverEnv = getServerEnv();
export const clientEnv = getClientEnv();

// Re-export for convenience
export const env = {
  ...serverEnv,
  ...clientEnv,
};

// Type exports
export type ServerEnv = z.infer<typeof serverEnvSchema>;
export type ClientEnv = z.infer<typeof clientEnvSchema>;
