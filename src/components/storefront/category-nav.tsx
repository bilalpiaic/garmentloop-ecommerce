"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { cn } from "@/lib/utils/cn";

interface Category {
  id: string;
  name: string;
  slug: string;
  children?: Category[];
}

interface CategoryNavProps {
  categories: Category[];
  className?: string;
}

/**
 * Category navigation component with dropdown/mega menu
 */
export function CategoryNav({ categories, className }: CategoryNavProps) {
  const pathname = usePathname();

  return (
    <nav className={cn("flex items-center gap-1", className)}>
      {categories.map((category) => (
        <CategoryNavItem
          key={category.id}
          category={category}
          isActive={pathname.startsWith(`/categories/${category.slug}`)}
        />
      ))}
    </nav>
  );
}

/**
 * Single category nav item with dropdown
 */
function CategoryNavItem({
  category,
  isActive,
}: {
  category: Category;
  isActive: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const hasChildren = category.children && category.children.length > 0;

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <Link
        href={`/categories/${category.slug}`}
        className={cn(
          "flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition-colors",
          isActive
            ? "bg-primary/10 text-primary"
            : "hover:bg-muted hover:text-foreground"
        )}
      >
        {category.name}
        {hasChildren ? <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform",
              isOpen && "rotate-180"
            )}
          /> : null}
      </Link>

      {/* Dropdown Menu */}
      {hasChildren && isOpen ? <div className="absolute left-0 top-full z-50 min-w-[200px] pt-2">
          <div className="rounded-lg border bg-popover p-2 shadow-lg">
            <Link
              href={`/categories/${category.slug}`}
              className="block rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
            >
              All {category.name}
            </Link>
            <div className="my-1 border-t" />
            {category.children?.map((child) => (
              <Link
                key={child.id}
                href={`/categories/${child.slug}`}
                className="block rounded-md px-3 py-2 text-sm hover:bg-muted"
              >
                {child.name}
              </Link>
            ))}
          </div>
        </div> : null}
    </div>
  );
}

/**
 * Mobile category navigation
 */
export function CategoryNavMobile({
  categories,
  onSelect,
}: {
  categories: Category[];
  onSelect?: () => void;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const pathname = usePathname();

  return (
    <nav className="space-y-1">
      {categories.map((category) => {
        const hasChildren = category.children && category.children.length > 0;
        const isExpanded = expandedId === category.id;
        const isActive = pathname.startsWith(`/categories/${category.slug}`);

        return (
          <div key={category.id}>
            <div className="flex items-center">
              <Link
                href={`/categories/${category.slug}`}
                onClick={onSelect}
                className={cn(
                  "flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive ? "text-primary" : "hover:bg-muted"
                )}
              >
                {category.name}
              </Link>
              {hasChildren ? <button
                  onClick={() =>
                    setExpandedId(isExpanded ? null : category.id)
                  }
                  className="rounded-md p-2 hover:bg-muted"
                >
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 transition-transform",
                      isExpanded && "rotate-180"
                    )}
                  />
                </button> : null}
            </div>

            {/* Subcategories */}
            {hasChildren && isExpanded ? <div className="ml-4 space-y-1 border-l pl-4">
                {category.children?.map((child) => (
                  <Link
                    key={child.id}
                    href={`/categories/${child.slug}`}
                    onClick={onSelect}
                    className={cn(
                      "block rounded-md px-3 py-2 text-sm transition-colors",
                      pathname === `/categories/${child.slug}`
                        ? "text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {child.name}
                  </Link>
                ))}
              </div> : null}
          </div>
        );
      })}
    </nav>
  );
}

/**
 * Sidebar category filter for product listings
 */
export function CategorySidebar({
  categories,
  currentSlug,
}: {
  categories: Category[];
  currentSlug?: string;
}) {
  return (
    <aside className="space-y-4">
      <h3 className="font-semibold">Categories</h3>
      <nav className="space-y-1">
        <Link
          href="/products"
          className={cn(
            "block rounded-md px-3 py-2 text-sm transition-colors",
            !currentSlug
              ? "bg-primary/10 font-medium text-primary"
              : "hover:bg-muted"
          )}
        >
          All Products
        </Link>
        {categories.map((category) => (
          <CategorySidebarItem
            key={category.id}
            category={category}
            currentSlug={currentSlug}
          />
        ))}
      </nav>
    </aside>
  );
}

function CategorySidebarItem({
  category,
  currentSlug,
  depth = 0,
}: {
  category: Category;
  currentSlug?: string;
  depth?: number;
}) {
  const isActive = currentSlug === category.slug;
  const hasChildren = category.children && category.children.length > 0;

  return (
    <>
      <Link
        href={`/categories/${category.slug}`}
        className={cn(
          "block rounded-md px-3 py-2 text-sm transition-colors",
          isActive
            ? "bg-primary/10 font-medium text-primary"
            : "hover:bg-muted"
        )}
        style={{ paddingLeft: `${(depth + 1) * 12}px` }}
      >
        {category.name}
      </Link>
      {hasChildren ? category.children?.map((child) => (
          <CategorySidebarItem
            key={child.id}
            category={child}
            currentSlug={currentSlug}
            depth={depth + 1}
          />
        )) : null}
    </>
  );
}
