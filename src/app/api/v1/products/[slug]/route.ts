import { successResponse, Errors, handleApiError } from "@/lib/api";
import { getProductBySlug, getRelatedProducts } from "@/lib/db/queries/products";

import type { NextRequest } from "next/server";

interface RouteParams {
  params: Promise<{ slug: string }>;
}

/**
 * GET /api/v1/products/[slug]
 * Get a single product by slug with full details
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { slug } = await params;
    const { searchParams } = new URL(request.url);
    const includeRelated = searchParams.get("related") === "true";

    const product = await getProductBySlug(slug);

    if (!product) {
      return Errors.notFound("Product");
    }

    // Optionally include related products
    let related = undefined;
    if (includeRelated) {
      related = await getRelatedProducts(product.id, product.category.id, 4);
    }

    return successResponse({
      ...product,
      related,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
