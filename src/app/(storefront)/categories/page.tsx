import Link from "next/link";

import { prisma } from "@/lib/db";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Categories | GarmentLoop",
  description: "Browse all product categories at GarmentLoop Pakistan",
};

export const revalidate = 3600; // Revalidate every hour

/**
 * All categories page
 */
export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    where: {
      isActive: true,
      parentId: null, // Only top-level categories
    },
    orderBy: { sortOrder: "asc" },
    include: {
      _count: {
        select: { products: { where: { isActive: true } } },
      },
      children: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        include: {
          _count: {
            select: { products: { where: { isActive: true } } },
          },
        },
      },
    },
  });

  return (
    <div className="container-wide py-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Shop by Category</h1>
        <p className="mt-2 text-muted-foreground">
          Explore our complete collection of garments
        </p>
      </div>

      {/* Categories Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <div
            key={category.id}
            className="group overflow-hidden rounded-lg border bg-card"
          >
            {/* Category Header */}
            <Link
              href={`/categories/${category.slug}`}
              className="relative block aspect-[16/9] overflow-hidden bg-muted"
            >
              {category.image ? <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-105"
                  style={{ backgroundImage: `url(${category.image})` }}
                /> : null}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <h2 className="text-xl font-semibold text-white">
                  {category.name}
                </h2>
                <p className="text-sm text-white/80">
                  {category._count.products} products
                </p>
              </div>
            </Link>

            {/* Subcategories */}
            {category.children.length > 0 && (
              <div className="border-t p-4">
                <h3 className="mb-2 text-sm font-medium text-muted-foreground">
                  Subcategories
                </h3>
                <div className="flex flex-wrap gap-2">
                  {category.children.map((child) => (
                    <Link
                      key={child.id}
                      href={`/categories/${child.slug}`}
                      className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-sm transition-colors hover:bg-primary hover:text-primary-foreground"
                    >
                      {child.name}
                      <span className="text-xs text-muted-foreground group-hover:text-primary-foreground/70">
                        ({child._count.products})
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Empty State */}
      {categories.length === 0 && (
        <div className="py-12 text-center text-muted-foreground">
          No categories available yet.
        </div>
      )}
    </div>
  );
}
