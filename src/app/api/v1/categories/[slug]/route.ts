import { successResponse, Errors, handleApiError } from "@/lib/api";
import { prisma } from "@/lib/db";

import type { NextRequest } from "next/server";

interface RouteParams {
  params: Promise<{ slug: string }>;
}

/**
 * GET /api/v1/categories/[slug]
 * Get a single category by slug with products
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { slug } = await params;

    const category = await prisma.category.findUnique({
      where: { slug },
      include: {
        parent: {
          select: { id: true, name: true, slug: true },
        },
        children: {
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
          select: { id: true, name: true, slug: true, image: true },
        },
        sizeChart: true,
        _count: {
          select: { products: { where: { isActive: true } } },
        },
      },
    });

    if (!category || !category.isActive) {
      return Errors.notFound("Category");
    }

    return successResponse({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      image: category.image,
      parent: category.parent,
      children: category.children,
      productCount: category._count.products,
      sizeChart: category.sizeChart
        ? {
            unit: category.sizeChart.unit,
            measurements: category.sizeChart.measurements,
          }
        : null,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
