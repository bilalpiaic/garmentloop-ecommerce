import type { Prisma } from "@prisma/client";

/**
 * Pagination parameters
 */
export interface PaginationParams {
  page?: number;
  limit?: number;
}

/**
 * Paginated response structure
 */
export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

/**
 * Default pagination values
 */
export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 12;
export const MAX_LIMIT = 100;

/**
 * Calculate pagination skip and take values
 * @param params - Pagination parameters
 * @returns Skip and take values for Prisma queries
 */
export function getPagination(params: PaginationParams): {
  skip: number;
  take: number;
  page: number;
  limit: number;
} {
  const page = Math.max(1, params.page || DEFAULT_PAGE);
  const limit = Math.min(MAX_LIMIT, Math.max(1, params.limit || DEFAULT_LIMIT));
  const skip = (page - 1) * limit;

  return { skip, take: limit, page, limit };
}

/**
 * Create paginated response
 * @param items - Array of items
 * @param total - Total count of items
 * @param page - Current page
 * @param limit - Items per page
 * @returns Paginated response object
 */
export function createPaginatedResponse<T>(
  items: T[],
  total: number,
  page: number,
  limit: number
): PaginatedResponse<T> {
  const totalPages = Math.ceil(total / limit);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}

/**
 * Sort order type
 */
export type SortOrder = "asc" | "desc";

/**
 * Build orderBy clause for Prisma queries
 * @param sortBy - Field to sort by
 * @param sortOrder - Sort order (asc/desc)
 * @param allowedFields - List of allowed sort fields
 * @param defaultField - Default sort field
 * @returns Prisma orderBy clause
 */
export function buildOrderBy<T extends string>(
  sortBy: string | undefined,
  sortOrder: string | undefined,
  allowedFields: T[],
  defaultField: T = allowedFields[0] as T
): Record<T, SortOrder> {
  const field = allowedFields.includes(sortBy as T)
    ? (sortBy as T)
    : defaultField;
  const order: SortOrder = sortOrder === "asc" ? "asc" : "desc";

  return { [field]: order } as Record<T, SortOrder>;
}

/**
 * Build search filter for text fields
 * @param search - Search query
 * @param fields - Fields to search in
 * @returns Prisma OR filter clause
 */
export function buildSearchFilter(
  search: string | undefined,
  _fields: string[]
): Prisma.StringFilter | undefined {
  if (!search?.trim()) return undefined;

  const searchTerm = search.trim();
  // Note: SQLite doesn't support case-insensitive mode, use LIKE with lower()
  return {
    contains: searchTerm,
  };
}

/**
 * Build text search OR clause for multiple fields
 * @param search - Search query
 * @param fields - Fields to search in
 * @returns Array of OR conditions
 */
export function buildMultiFieldSearch(
  search: string | undefined,
  fields: string[]
): Record<string, Prisma.StringFilter>[] | undefined {
  if (!search?.trim()) return undefined;

  const searchTerm = search.trim();
  // Note: SQLite doesn't support case-insensitive mode
  return fields.map((field) => ({
    [field]: {
      contains: searchTerm,
    },
  }));
}

/**
 * Build price range filter
 * @param minPrice - Minimum price
 * @param maxPrice - Maximum price
 * @returns Prisma number filter
 */
export function buildPriceFilter(
  minPrice?: number,
  maxPrice?: number
): Prisma.IntFilter | undefined {
  if (minPrice === undefined && maxPrice === undefined) return undefined;

  const filter: Prisma.IntFilter = {};
  if (minPrice !== undefined) filter.gte = minPrice;
  if (maxPrice !== undefined) filter.lte = maxPrice;

  return filter;
}

/**
 * Build date range filter
 * @param from - Start date
 * @param to - End date
 * @returns Prisma date filter
 */
export function buildDateFilter(
  from?: Date | string,
  to?: Date | string
): Prisma.DateTimeFilter | undefined {
  if (!from && !to) return undefined;

  const filter: Prisma.DateTimeFilter = {};
  if (from) filter.gte = new Date(from);
  if (to) filter.lte = new Date(to);

  return filter;
}

/**
 * Safe transaction wrapper
 * @param fn - Transaction function
 * @param prismaClient - Prisma client instance
 * @returns Transaction result
 */
export async function withTransaction<T>(
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
  prismaClient: { $transaction: (fn: (tx: Prisma.TransactionClient) => Promise<T>) => Promise<T> }
): Promise<T> {
  return prismaClient.$transaction(fn);
}

/**
 * Exclude fields from an object
 * @param obj - Source object
 * @param keys - Keys to exclude
 * @returns Object without excluded keys
 */
export function exclude<T extends Record<string, unknown>, K extends keyof T>(
  obj: T,
  keys: K[]
): Omit<T, K> {
  const result = { ...obj };
  for (const key of keys) {
    delete result[key];
  }
  return result;
}
