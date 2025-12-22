import { headers } from "next/headers";

import type { NextRequest } from "next/server";

/**
 * Rate limit configuration
 */
export interface RateLimitConfig {
  /** Maximum requests allowed */
  limit: number;
  /** Time window in seconds */
  windowSeconds: number;
}

/**
 * Rate limit result
 */
export interface RateLimitResult {
  success: boolean;
  remaining: number;
  reset: number;
}

/**
 * In-memory rate limit store (for development)
 * In production, use Redis
 */
const rateLimitStore = new Map<
  string,
  { count: number; resetTime: number }
>();

/**
 * Default rate limits
 */
export const RateLimits = {
  /** Anonymous users: 100 requests per minute */
  anonymous: { limit: 100, windowSeconds: 60 },

  /** Authenticated users: 1000 requests per minute */
  authenticated: { limit: 1000, windowSeconds: 60 },

  /** Strict limit for sensitive operations: 10 per minute */
  strict: { limit: 10, windowSeconds: 60 },

  /** Very strict for things like password reset: 3 per hour */
  veryStrict: { limit: 3, windowSeconds: 3600 },
} as const;

/**
 * Get client identifier for rate limiting
 */
export function getClientIdentifier(request: NextRequest): string {
  // Try to get the real IP from headers (for proxied requests)
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }

  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp;
  }

  // Fallback to unknown (request.ip is not available in newer Next.js)
  return "unknown";
}

/**
 * Get client identifier from headers (for use in route handlers)
 */
export async function getClientIdentifierFromHeaders(): Promise<string> {
  const headersList = await headers();

  const forwardedFor = headersList.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }

  const realIp = headersList.get("x-real-ip");
  if (realIp) {
    return realIp;
  }

  return "unknown";
}

/**
 * Check rate limit (in-memory implementation)
 * For production, replace with Redis-based implementation
 */
export async function checkRateLimit(
  identifier: string,
  config: RateLimitConfig = RateLimits.anonymous
): Promise<RateLimitResult> {
  const now = Date.now();
  const key = identifier;
  const resetTime = now + config.windowSeconds * 1000;

  const existing = rateLimitStore.get(key);

  // If no existing entry or window has expired, create new entry
  if (!existing || existing.resetTime < now) {
    rateLimitStore.set(key, { count: 1, resetTime });
    return {
      success: true,
      remaining: config.limit - 1,
      reset: resetTime,
    };
  }

  // Increment count
  existing.count++;

  // Check if over limit
  if (existing.count > config.limit) {
    return {
      success: false,
      remaining: 0,
      reset: existing.resetTime,
    };
  }

  return {
    success: true,
    remaining: config.limit - existing.count,
    reset: existing.resetTime,
  };
}

/**
 * Apply rate limit and return headers
 */
export function getRateLimitHeaders(result: RateLimitResult): HeadersInit {
  return {
    "X-RateLimit-Limit": result.remaining.toString(),
    "X-RateLimit-Remaining": Math.max(0, result.remaining).toString(),
    "X-RateLimit-Reset": new Date(result.reset).toISOString(),
  };
}

/**
 * Clean up expired entries (call periodically)
 */
export function cleanupRateLimitStore(): void {
  const now = Date.now();
  for (const [key, value] of rateLimitStore.entries()) {
    if (value.resetTime < now) {
      rateLimitStore.delete(key);
    }
  }
}

// Cleanup every 5 minutes in development
if (process.env.NODE_ENV === "development") {
  setInterval(cleanupRateLimitStore, 5 * 60 * 1000);
}
