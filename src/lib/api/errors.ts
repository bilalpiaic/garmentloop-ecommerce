import { ZodError } from "zod";

import { Errors } from "./response";

import type { ApiResponse } from "./response";
import type { NextResponse } from "next/server";

/**
 * Custom API Error class
 */
export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number = 400,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Not Found Error
 */
export class NotFoundError extends ApiError {
  constructor(resource: string = "Resource") {
    super("NOT_FOUND", `${resource} not found`, 404);
    this.name = "NotFoundError";
  }
}

/**
 * Validation Error
 */
export class ValidationError extends ApiError {
  constructor(details: Record<string, unknown>) {
    super("VALIDATION_ERROR", "Validation failed", 400, details);
    this.name = "ValidationError";
  }
}

/**
 * Unauthorized Error
 */
export class UnauthorizedError extends ApiError {
  constructor(message: string = "Unauthorized") {
    super("UNAUTHORIZED", message, 401);
    this.name = "UnauthorizedError";
  }
}

/**
 * Forbidden Error
 */
export class ForbiddenError extends ApiError {
  constructor(message: string = "Forbidden") {
    super("FORBIDDEN", message, 403);
    this.name = "ForbiddenError";
  }
}

/**
 * Conflict Error (e.g., duplicate resource)
 */
export class ConflictError extends ApiError {
  constructor(message: string) {
    super("CONFLICT", message, 409);
    this.name = "ConflictError";
  }
}

/**
 * Format Zod errors into a user-friendly structure
 */
export function formatZodError(error: ZodError): Record<string, string[]> {
  const formattedErrors: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const path = issue.path.join(".") || "root";
    if (!formattedErrors[path]) {
      formattedErrors[path] = [];
    }
    formattedErrors[path].push(issue.message);
  }

  return formattedErrors;
}

/**
 * Handle API errors and return appropriate response
 */
export function handleApiError(
  error: unknown
): NextResponse<ApiResponse<never>> {
  // Handle Zod validation errors
  if (error instanceof ZodError) {
    return Errors.validationError({ fields: formatZodError(error) });
  }

  // Handle custom API errors
  if (error instanceof ApiError) {
    return Errors.badRequest(error.message, error.details);
  }

  // Handle specific error types
  if (error instanceof NotFoundError) {
    return Errors.notFound(error.message);
  }

  if (error instanceof UnauthorizedError) {
    return Errors.unauthorized(error.message);
  }

  if (error instanceof ForbiddenError) {
    return Errors.forbidden(error.message);
  }

  if (error instanceof ConflictError) {
    return Errors.conflict(error.message);
  }

  // Handle Prisma errors
  if (isPrismaError(error)) {
    return handlePrismaError(error);
  }

  // Log unexpected errors
  console.error("Unexpected API error:", error);

  // Return generic internal error
  return Errors.internalError();
}

/**
 * Type guard for Prisma errors
 */
function isPrismaError(
  error: unknown
): error is { code: string; meta?: Record<string, unknown> } {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code: unknown }).code === "string"
  );
}

/**
 * Handle Prisma-specific errors
 */
function handlePrismaError(error: {
  code: string;
  meta?: Record<string, unknown>;
}): NextResponse<ApiResponse<never>> {
  switch (error.code) {
    case "P2002":
      // Unique constraint violation
      return Errors.conflict("A record with this value already exists");

    case "P2025":
      // Record not found
      return Errors.notFound("Record");

    case "P2003":
      // Foreign key constraint violation
      return Errors.badRequest("Invalid reference to related record");

    case "P2014":
      // Required relation violation
      return Errors.badRequest("Required relation not satisfied");

    default:
      console.error("Unhandled Prisma error:", error);
      return Errors.internalError();
  }
}

/**
 * Async wrapper for route handlers with error handling
 */
export function withErrorHandling<T>(
  handler: () => Promise<NextResponse<T>>
): Promise<NextResponse<T | ApiResponse<never>>> {
  return handler().catch(handleApiError);
}
