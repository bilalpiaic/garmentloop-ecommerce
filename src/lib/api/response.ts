import { NextResponse } from "next/server";

import type { PaginatedResponse } from "@/lib/db/utils";

/**
 * Standard API response structure
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
  meta?: {
    timestamp: string;
    requestId?: string;
  };
}

/**
 * Create a success response
 */
export function successResponse<T>(
  data: T,
  status: number = 200
): NextResponse<ApiResponse<T>> {
  return NextResponse.json(
    {
      success: true,
      data,
      meta: {
        timestamp: new Date().toISOString(),
      },
    },
    { status }
  );
}

/**
 * Create a paginated success response
 */
export function paginatedResponse<T>(
  result: PaginatedResponse<T>,
  status: number = 200
): NextResponse<ApiResponse<PaginatedResponse<T>>> {
  return NextResponse.json(
    {
      success: true,
      data: result,
      meta: {
        timestamp: new Date().toISOString(),
      },
    },
    { status }
  );
}

/**
 * Create an error response
 */
export function errorResponse(
  code: string,
  message: string,
  status: number = 400,
  details?: Record<string, unknown>
): NextResponse<ApiResponse<never>> {
  return NextResponse.json(
    {
      success: false,
      error: {
        code,
        message,
        details,
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    },
    { status }
  );
}

/**
 * Standard error codes
 */
export const ErrorCodes = {
  // Client errors (4xx)
  BAD_REQUEST: "BAD_REQUEST",
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  NOT_FOUND: "NOT_FOUND",
  CONFLICT: "CONFLICT",
  VALIDATION_ERROR: "VALIDATION_ERROR",
  RATE_LIMITED: "RATE_LIMITED",
  UNPROCESSABLE_ENTITY: "UNPROCESSABLE_ENTITY",

  // Server errors (5xx)
  INTERNAL_ERROR: "INTERNAL_ERROR",
  SERVICE_UNAVAILABLE: "SERVICE_UNAVAILABLE",

  // Business logic errors
  INSUFFICIENT_STOCK: "INSUFFICIENT_STOCK",
  INVALID_DISCOUNT_CODE: "INVALID_DISCOUNT_CODE",
  PAYMENT_FAILED: "PAYMENT_FAILED",
  ORDER_NOT_CANCELLABLE: "ORDER_NOT_CANCELLABLE",
} as const;

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];

/**
 * Predefined error responses
 */
export const Errors = {
  badRequest: (message: string = "Bad request", details?: Record<string, unknown>) =>
    errorResponse(ErrorCodes.BAD_REQUEST, message, 400, details),

  unauthorized: (message: string = "Unauthorized") =>
    errorResponse(ErrorCodes.UNAUTHORIZED, message, 401),

  forbidden: (message: string = "Forbidden") =>
    errorResponse(ErrorCodes.FORBIDDEN, message, 403),

  notFound: (resource: string = "Resource") =>
    errorResponse(ErrorCodes.NOT_FOUND, `${resource} not found`, 404),

  conflict: (message: string) =>
    errorResponse(ErrorCodes.CONFLICT, message, 409),

  validationError: (details: Record<string, unknown>) =>
    errorResponse(ErrorCodes.VALIDATION_ERROR, "Validation failed", 400, details),

  rateLimited: () =>
    errorResponse(ErrorCodes.RATE_LIMITED, "Rate limit exceeded", 429),

  internalError: (message: string = "Internal server error") =>
    errorResponse(ErrorCodes.INTERNAL_ERROR, message, 500),

  serviceUnavailable: (service: string = "Service") =>
    errorResponse(ErrorCodes.SERVICE_UNAVAILABLE, `${service} is temporarily unavailable`, 503),

  insufficientStock: (productName: string) =>
    errorResponse(ErrorCodes.INSUFFICIENT_STOCK, `Insufficient stock for ${productName}`, 409),

  invalidDiscountCode: () =>
    errorResponse(ErrorCodes.INVALID_DISCOUNT_CODE, "Invalid or expired discount code", 400),

  paymentFailed: (reason: string) =>
    errorResponse(ErrorCodes.PAYMENT_FAILED, `Payment failed: ${reason}`, 400),

  orderNotCancellable: () =>
    errorResponse(ErrorCodes.ORDER_NOT_CANCELLABLE, "Order cannot be cancelled at this stage", 400),
};
