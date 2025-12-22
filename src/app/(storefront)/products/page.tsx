import { ChevronRight, Grid3X3, List, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { ProductCard, ProductCardSkeleton, CategorySidebar } from "@/components/storefront";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/db";
import { getProducts, type ProductFilters, type ProductSortBy } from "@/lib/db/queries/products";
import { cn } from "@/lib/utils/cn";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "All Products | GarmentLoop",
  description: "Browse our complete collection of garments at GarmentLoop Pakistan",
};

export const revalidate = 60; // Revalidate every minute

interface ProductsPageProps {
  searchParams: Promise<{
    page?: string;
    sort?: string;
    minPrice?: string;
    maxPrice?: string;
    sizes?: string;
    colors?: string;
    fit?: string;
    featured?: string;
    search?: string;
    view?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const search = await searchParams;

  // Fetch categories for sidebar
  const categories = await prisma.category.findMany({
    where: { isActive: true, parentId: null },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      children: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        select: { id: true, name: true, slug: true },
      },
    },
  });

  // Parse filters from search params
  const filters: ProductFilters = {
    search: search.search,
    minPrice: search.minPrice ? parseInt(search.minPrice) : undefined,
    maxPrice: search.maxPrice ? parseInt(search.maxPrice) : undefined,
    sizes: search.sizes ? search.sizes.split(",") : undefined,
    colors: search.colors ? search.colors.split(",") : undefined,
    fit: search.fit,
    featured: search.featured === "true" ? true : undefined,
  };

  const page = parseInt(search.page || "1");
  const sortBy = (search.sort as ProductSortBy) || "createdAt";
  const viewMode = search.view === "list" ? "list" : "grid";

  return (
    <div className="container-wide py-8">
      {/* Breadcrumbs */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="text-foreground">All Products</span>
      </nav>

      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          {search.search
            ? `Search results for "${search.search}"`
            : search.featured === "true"
            ? "Featured Products"
            : "All Products"}
        </h1>
        <p className="mt-2 text-muted-foreground">
          Explore our complete collection of premium garments
        </p>
      </div>

      <div className="flex gap-8">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <CategorySidebar categories={categories} />

          {/* Price Filter */}
          <div className="mt-6 space-y-4">
            <h3 className="font-semibold">Price Range</h3>
            <div className="flex gap-2">
              <Link
                href={updateSearchParams(search, { minPrice: undefined, maxPrice: "3000" })}
                className={cn(
                  "rounded-md border px-3 py-1 text-sm transition-colors",
                  search.maxPrice === "3000" && !search.minPrice
                    ? "border-primary bg-primary/10"
                    : "hover:bg-muted"
                )}
              >
                Under Rs. 3,000
              </Link>
              <Link
                href={updateSearchParams(search, { minPrice: "3000", maxPrice: "7000" })}
                className={cn(
                  "rounded-md border px-3 py-1 text-sm transition-colors",
                  search.minPrice === "3000" && search.maxPrice === "7000"
                    ? "border-primary bg-primary/10"
                    : "hover:bg-muted"
                )}
              >
                Rs. 3,000 - 7,000
              </Link>
            </div>
            <div className="flex gap-2">
              <Link
                href={updateSearchParams(search, { minPrice: "7000", maxPrice: undefined })}
                className={cn(
                  "rounded-md border px-3 py-1 text-sm transition-colors",
                  search.minPrice === "7000" && !search.maxPrice
                    ? "border-primary bg-primary/10"
                    : "hover:bg-muted"
                )}
              >
                Above Rs. 7,000
              </Link>
              {(search.minPrice || search.maxPrice) ? <Link
                  href={updateSearchParams(search, { minPrice: undefined, maxPrice: undefined })}
                  className="rounded-md border px-3 py-1 text-sm text-destructive hover:bg-destructive/10"
                >
                  Clear
                </Link> : null}
            </div>
          </div>

          {/* Fit Type Filter */}
          <div className="mt-6 space-y-4">
            <h3 className="font-semibold">Fit Type</h3>
            <div className="space-y-2">
              {["SLIM", "REGULAR", "RELAXED"].map((fit) => (
                <Link
                  key={fit}
                  href={updateSearchParams(search, { fit: search.fit === fit ? undefined : fit })}
                  className={cn(
                    "block rounded-md px-3 py-2 text-sm transition-colors",
                    search.fit === fit
                      ? "bg-primary/10 font-medium text-primary"
                      : "hover:bg-muted"
                  )}
                >
                  {fit.charAt(0) + fit.slice(1).toLowerCase()} Fit
                </Link>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1">
          {/* Filters Bar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="lg:hidden">
                <SlidersHorizontal className="mr-2 h-4 w-4" />
                Filters
              </Button>

              {/* Active Filters */}
              <ActiveFilters searchParams={search} />
            </div>

            <div className="flex items-center gap-4">
              {/* View Toggle */}
              <div className="flex rounded-md border">
                <Link
                  href={updateSearchParams(search, { view: "grid" })}
                  className={cn(
                    "rounded-l-md p-2",
                    viewMode === "grid" ? "bg-muted" : "hover:bg-muted"
                  )}
                >
                  <Grid3X3 className="h-4 w-4" />
                </Link>
                <Link
                  href={updateSearchParams(search, { view: "list" })}
                  className={cn(
                    "rounded-r-md border-l p-2",
                    viewMode === "list" ? "bg-muted" : "hover:bg-muted"
                  )}
                >
                  <List className="h-4 w-4" />
                </Link>
              </div>

              {/* Sort */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Sort:</span>
                <SortSelect currentSort={sortBy} searchParams={search} />
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <Suspense fallback={<ProductGridSkeleton viewMode={viewMode} />}>
            <ProductsGrid
              filters={filters}
              page={page}
              sortBy={sortBy}
              viewMode={viewMode}
            />
          </Suspense>
        </div>
      </div>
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
  viewMode,
}: {
  filters: ProductFilters;
  page: number;
  sortBy: ProductSortBy;
  viewMode: "grid" | "list";
}) {
  const result = await getProducts(filters, { page, limit: 12 }, sortBy, "desc");

  if (result.items.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-lg text-muted-foreground">No products found.</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Try adjusting your filters or search terms.
        </p>
        <Button variant="outline" className="mt-4" asChild>
          <Link href="/products">Clear All Filters</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <div
        className={cn(
          viewMode === "grid"
            ? "product-grid"
            : "flex flex-col gap-4"
        )}
      >
        {result.items.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            className={viewMode === "list" ? "flex-row" : undefined}
          />
        ))}
      </div>

      {/* Pagination */}
      {result.pagination.totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          {page > 1 && (
            <Link
              href={`?page=${page - 1}`}
              className="rounded-md px-4 py-2 text-sm font-medium hover:bg-muted"
            >
              Previous
            </Link>
          )}

          {Array.from({ length: result.pagination.totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === result.pagination.totalPages || Math.abs(p - page) <= 2)
            .map((pageNum, index, arr) => (
              <span key={pageNum}>
                {index > 0 && arr[index - 1] !== pageNum - 1 && (
                  <span className="px-2">...</span>
                )}
                <Link
                  href={`?page=${pageNum}`}
                  className={cn(
                    "rounded-md px-4 py-2 text-sm font-medium transition-colors",
                    pageNum === page
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  )}
                >
                  {pageNum}
                </Link>
              </span>
            ))}

          {page < result.pagination.totalPages && (
            <Link
              href={`?page=${page + 1}`}
              className="rounded-md px-4 py-2 text-sm font-medium hover:bg-muted"
            >
              Next
            </Link>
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
  searchParams,
}: {
  currentSort: string;
  searchParams: Record<string, string | undefined>;
}) {
  const sortOptions = [
    { value: "createdAt", label: "Newest" },
    { value: "price", label: "Price" },
    { value: "name", label: "Name" },
  ];

  return (
    <div className="flex gap-1">
      {sortOptions.map((option) => (
        <Link
          key={option.value}
          href={updateSearchParams(searchParams, { sort: option.value, page: "1" })}
          className={cn(
            "rounded-md px-3 py-1 text-sm transition-colors",
            currentSort === option.value
              ? "bg-primary text-primary-foreground"
              : "hover:bg-muted"
          )}
        >
          {option.label}
        </Link>
      ))}
    </div>
  );
}

/**
 * Active filters display
 */
function ActiveFilters({
  searchParams,
}: {
  searchParams: Record<string, string | undefined>;
}) {
  const filters: { key: string; label: string }[] = [];

  if (searchParams.search) {
    filters.push({ key: "search", label: `"${searchParams.search}"` });
  }
  if (searchParams.fit) {
    filters.push({ key: "fit", label: `${searchParams.fit} Fit` });
  }
  if (searchParams.minPrice || searchParams.maxPrice) {
    const min = searchParams.minPrice || "0";
    const max = searchParams.maxPrice || "∞";
    filters.push({ key: "price", label: `Rs. ${min} - ${max}` });
  }

  if (filters.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {filters.map((filter) => (
        <Link
          key={filter.key}
          href={updateSearchParams(searchParams, { [filter.key]: undefined, minPrice: filter.key === "price" ? undefined : searchParams.minPrice, maxPrice: filter.key === "price" ? undefined : searchParams.maxPrice })}
          className="inline-flex items-center gap-1 rounded-full border bg-muted px-3 py-1 text-sm"
        >
          {filter.label}
          <span className="ml-1 text-muted-foreground">×</span>
        </Link>
      ))}
      <Link
        href="/products"
        className="text-sm text-primary hover:underline"
      >
        Clear all
      </Link>
    </div>
  );
}

/**
 * Product grid skeleton
 */
function ProductGridSkeleton({ viewMode }: { viewMode: "grid" | "list" }) {
  return (
    <div
      className={cn(
        viewMode === "grid" ? "product-grid" : "flex flex-col gap-4"
      )}
    >
      {Array.from({ length: 12 }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

/**
 * Helper to update search params
 */
function updateSearchParams(
  current: Record<string, string | undefined>,
  updates: Record<string, string | undefined>
): string {
  const params = new URLSearchParams();
  const merged = { ...current, ...updates };

  Object.entries(merged).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      params.set(key, value);
    }
  });

  const queryString = params.toString();
  return queryString ? `?${queryString}` : "/products";
}
