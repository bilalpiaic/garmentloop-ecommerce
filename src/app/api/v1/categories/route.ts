import { successResponse, handleApiError } from "@/lib/api";
import { prisma } from "@/lib/db";

import type { NextRequest } from "next/server";

/**
 * GET /api/v1/categories
 * List all active categories with optional parent filter
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parentId = searchParams.get("parentId");
    const includeChildren = searchParams.get("includeChildren") === "true";

    const categories = await prisma.category.findMany({
      where: {
        isActive: true,
        parentId: parentId || null,
      },
      include: {
        children: includeChildren
          ? {
              where: { isActive: true },
              orderBy: { sortOrder: "asc" },
            }
          : false,
        _count: {
          select: { products: { where: { isActive: true } } },
        },
      },
      orderBy: { sortOrder: "asc" },
    });

    const formattedCategories = categories.map((category) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      image: category.image,
      productCount: category._count.products,
      children: includeChildren && category.children
        ? category.children.map((child) => ({
            id: child.id,
            name: child.name,
            slug: child.slug,
            description: child.description,
            image: child.image,
          }))
        : undefined,
    }));

    return successResponse(formattedCategories);
  } catch (error) {
    return handleApiError(error);
  }
}
