import { ChevronRight, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProductCard, ProductCardSkeleton } from "@/components/storefront";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/db";
import { getProducts, type ProductFilters, type ProductSortBy } from "@/lib/db/queries/products";

import type { Metadata } from "next";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    page?: string;
    sort?: string;
    minPrice?: string;
    maxPrice?: string;
    sizes?: string;
    colors?: string;
    fit?: string;
  }>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await prisma.category.findUnique({
    where: { slug },
    select: { name: true, description: true },
  });

  if (!category) {
    return { title: "Category Not Found" };
  }

  return {
    title: `${category.name} | GarmentLoop`,
    description: category.description || `Shop ${category.name} at GarmentLoop Pakistan`,
  };
}

export const revalidate = 60; // Revalidate every minute

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { slug } = await params;
  const search = await searchParams;

  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      parent: { select: { name: true, slug: true } },
      children: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        select: { id: true, name: true, slug: true },
      },
      sizeChart: true,
    },
  });

  if (!category || !category.isActive) {
    notFound();
  }

  // Parse filters from search params
  const filters: ProductFilters = {
    category: slug,
    minPrice: search.minPrice ? parseInt(search.minPrice) : undefined,
    maxPrice: search.maxPrice ? parseInt(search.maxPrice) : undefined,
    sizes: search.sizes ? search.sizes.split(",") : undefined,
    colors: search.colors ? search.colors.split(",") : undefined,
    fit: search.fit,
  };

  const page = parseInt(search.page || "1");
  const sortBy = (search.sort as ProductSortBy) || "createdAt";

  return (
    <div className="container-wide py-8">
      {/* Breadcrumbs */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="h-4 w-4" />
        <Link href="/categories" className="hover:text-foreground">
          Categories
        </Link>
        {category.parent ? <>
            <ChevronRight className="h-4 w-4" />
            <Link
              href={`/categories/${category.parent.slug}`}
              className="hover:text-foreground"
            >
              {category.parent.name}
            </Link>
          </> : null}
        <ChevronRight className="h-4 w-4" />
        <span className="text-foreground">{category.name}</span>
      </nav>

      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{category.name}</h1>
        {category.description ? <p className="mt-2 text-muted-foreground">{category.description}</p> : null}
      </div>

      {/* Subcategories */}
      {category.children.length > 0 && (
        <div className="mb-8">
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/categories/${slug}`}
              className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              All {category.name}
            </Link>
            {category.children.map((child) => (
              <Link
                key={child.id}
                href={`/categories/${child.slug}`}
                className="rounded-full border px-4 py-2 text-sm transition-colors hover:bg-muted"
              >
                {child.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Size Chart Link */}
      {category.sizeChart ? <div className="mb-6 flex items-center gap-4 rounded-lg border bg-muted/30 p-4">
          <span className="text-sm">
            Need help with sizing? Check our size guide for {category.name}
          </span>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/categories/${slug}/size-chart`}>View Size Chart</Link>
          </Button>
        </div> : null}

      {/* Filters Bar */}
      <div className="mb-6 flex items-center justify-between">
        <Button variant="outline" size="sm">
          <SlidersHorizontal className="mr-2 h-4 w-4" />
          Filters
        </Button>

        <div className="flex items-center gap-4">
          <label className="text-sm text-muted-foreground">Sort by:</label>
          <SortSelect currentSort={sortBy} baseUrl={`/categories/${slug}`} searchParams={search} />
        </div>
      </div>

      {/* Products Grid */}
      <Suspense fallback={<ProductGridSkeleton />}>
        <ProductsGrid filters={filters} page={page} sortBy={sortBy} />
      </Suspense>
    </div>
  );
}

/**
 * Products grid with pagination
 */
async function ProductsGrid({
  filters,
  page,
  sortBy,
}: {
  filters: ProductFilters;
  page: number;
  sortBy: ProductSortBy;
}) {
  const result = await getProducts(filters, { page, limit: 12 }, sortBy, "desc");

  if (result.items.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">No products found in this category.</p>
        <Button variant="outline" className="mt-4" asChild>
          <Link href="/products">Browse All Products</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="product-grid">
        {result.items.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {/* Pagination */}
      {result.pagination.totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          {Array.from({ length: result.pagination.totalPages }, (_, i) => i + 1).map(
            (pageNum) => (
              <Link
                key={pageNum}
                href={`?page=${pageNum}`}
                className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                  pageNum === page
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                }`}
              >
                {pageNum}
              </Link>
            )
          )}
        </div>
      )}

      {/* Results Summary */}
      <p className="mt-4 text-center text-sm text-muted-foreground">
        Showing {(page - 1) * 12 + 1}-
        {Math.min(page * 12, result.pagination.total)} of{" "}
        {result.pagination.total} products
      </p>
    </>
  );
}

/**
 * Sort select component
 */
function SortSelect({
  currentSort,
  baseUrl,
  searchParams,
}: {
  currentSort: string;
  baseUrl: string;
  searchParams: Record<string, string | undefined>;
}) {
  const sortOptions = [
    { value: "createdAt", label: "Newest" },
    { value: "price", label: "Price: Low to High" },
    { value: "name", label: "Name: A-Z" },
  ];

  return (
    <div className="flex gap-2">
      {sortOptions.map((option) => {
        const params = new URLSearchParams();
        Object.entries(searchParams).forEach(([key, value]) => {
          if (value && key !== "sort") params.set(key, value);
        });
        params.set("sort", option.value);

        return (
          <Link
            key={option.value}
            href={`${baseUrl}?${params.toString()}`}
            className={`rounded-md px-3 py-1 text-sm transition-colors ${
              currentSort === option.value
                ? "bg-primary text-primary-foreground"
                : "hover:bg-muted"
            }`}
          >
            {option.label}
          </Link>
        );
      })}
    </div>
  );
}

/**
 * Product grid skeleton
 */
function ProductGridSkeleton() {
  return (
    <div className="product-grid">
      {Array.from({ length: 12 }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
