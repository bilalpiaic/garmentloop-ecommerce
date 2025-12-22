import { successResponse, handleApiError } from "@/lib/api";
import { prisma } from "@/lib/db";

import type { NextRequest } from "next/server";

/**
 * GET /api/v1/banners
 * Get active banners for display
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const position = searchParams.get("position") as
      | "HERO"
      | "CATEGORY"
      | "SIDEBAR"
      | "POPUP"
      | null;

    const now = new Date();

    const banners = await prisma.banner.findMany({
      where: {
        isActive: true,
        startsAt: { lte: now },
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
        ...(position && { position }),
      },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        title: true,
        subtitle: true,
        imageUrl: true,
        mobileImageUrl: true,
        linkUrl: true,
        linkText: true,
        position: true,
      },
    });

    return successResponse(banners);
  } catch (error) {
    return handleApiError(error);
  }
}
