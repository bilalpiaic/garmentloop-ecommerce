import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";

import type { NextRequest} from "next/server";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

/**
 * GET /api/v1/categories/[slug]/size-chart
 * Get size chart for a category
 */
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { slug } = await context.params;

    // Get category with size chart
    const category = await prisma.category.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        slug: true,
        sizeChart: {
          select: {
            id: true,
            name: true,
            measurements: true,
            unit: true,
            notes: true,
          },
        },
      },
    });

    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    if (!category.sizeChart) {
      return NextResponse.json(
        { error: "Size chart not available for this category" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: {
        category: {
          id: category.id,
          name: category.name,
          slug: category.slug,
        },
        sizeChart: {
          id: category.sizeChart.id,
          name: category.sizeChart.name,
          measurements: category.sizeChart.measurements,
          unit: category.sizeChart.unit,
          notes: category.sizeChart.notes,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching size chart:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
