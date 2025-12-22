import { paginatedResponse, handleApiError } from "@/lib/api";
import { getProducts } from "@/lib/db/queries/products";
import { productListQuerySchema } from "@/lib/validations/products";

import type { NextRequest } from "next/server";

/**
 * GET /api/v1/products
 * List products with filters, pagination, and sorting
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Parse and validate query params
    const params = productListQuerySchema.parse({
      page: searchParams.get("page") || 1,
      limit: searchParams.get("limit") || 12,
      category: searchParams.get("category") || undefined,
      search: searchParams.get("search") || undefined,
      minPrice: searchParams.get("minPrice") || undefined,
      maxPrice: searchParams.get("maxPrice") || undefined,
      sizes: searchParams.get("sizes") || undefined,
      colors: searchParams.get("colors") || undefined,
      fit: searchParams.get("fit") || undefined,
      inStock: searchParams.get("inStock") || undefined,
      featured: searchParams.get("featured") || undefined,
      sortBy: searchParams.get("sortBy") || "createdAt",
      sortOrder: searchParams.get("sortOrder") || "desc",
    });

    const result = await getProducts(
      {
        category: params.category,
        search: params.search,
        minPrice: params.minPrice,
        maxPrice: params.maxPrice,
        sizes: params.sizes,
        colors: params.colors,
        fit: params.fit,
        inStock: params.inStock,
        featured: params.featured,
      },
      { page: params.page, limit: params.limit },
      params.sortBy,
      params.sortOrder
    );

    return paginatedResponse(result);
  } catch (error) {
    return handleApiError(error);
  }
}
