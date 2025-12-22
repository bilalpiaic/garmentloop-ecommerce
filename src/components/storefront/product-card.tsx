"use client";

import { Heart, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { formatPriceShort, calculateDiscount } from "@/lib/utils";
import { cn } from "@/lib/utils/cn";

import type { ProductListItem } from "@/lib/db/queries/products";

interface ProductCardProps {
  product: ProductListItem;
  className?: string;
}

/**
 * Product card component for product listings
 */
export function ProductCard({ product, className }: ProductCardProps) {
  const hasDiscount = product.salePrice && product.salePrice < product.minPrice;
  const discountPercent = hasDiscount
    ? calculateDiscount(product.minPrice, product.salePrice!)
    : 0;
  const displayPrice = hasDiscount ? product.salePrice! : product.minPrice;

  return (
    <div
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-lg border bg-card transition-all hover:shadow-lg",
        className
      )}
    >
      {/* Image Container */}
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-product overflow-hidden bg-muted"
      >
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <ShoppingBag className="h-12 w-12 text-muted-foreground/50" />
          </div>
        )}

        {/* Badges */}
        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {hasDiscount ? <span className="badge badge-error">{discountPercent}% OFF</span> : null}
          {product.isFeatured ? <span className="badge badge-primary">Featured</span> : null}
        </div>

        {/* Quick Actions */}
        <div className="absolute right-2 top-2 flex flex-col gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <Button
            variant="secondary"
            size="icon"
            className="h-8 w-8 rounded-full"
            onClick={(e) => {
              e.preventDefault();
              // TODO: Add to wishlist
            }}
          >
            <Heart className="h-4 w-4" />
            <span className="sr-only">Add to wishlist</span>
          </Button>
        </div>
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col p-3">
        {/* Category */}
        <p className="mb-1 text-xs text-muted-foreground">
          {product.categoryName}
        </p>

        {/* Name */}
        <Link
          href={`/products/${product.slug}`}
          className="line-clamp-2 font-medium leading-tight hover:text-primary"
        >
          {product.name}
        </Link>

        {/* Price */}
        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <span className="price text-lg">{formatPriceShort(displayPrice)}</span>
          {hasDiscount ? <span className="price-original text-sm">
              {formatPriceShort(product.minPrice)}
            </span> : null}
        </div>

        {/* Available Colors */}
        {product.colors.length > 1 && (
          <div className="mt-2 flex items-center gap-1">
            <span className="text-xs text-muted-foreground">
              {product.colors.length} colors
            </span>
          </div>
        )}

        {/* Available Sizes */}
        {product.sizes.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1">
            {product.sizes.slice(0, 5).map((size) => (
              <span
                key={size}
                className="rounded border px-1.5 py-0.5 text-2xs text-muted-foreground"
              >
                {size}
              </span>
            ))}
            {product.sizes.length > 5 && (
              <span className="text-2xs text-muted-foreground">
                +{product.sizes.length - 5}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Product card skeleton for loading states
 */
export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border bg-card">
      <div className="aspect-product skeleton" />
      <div className="flex flex-col gap-2 p-3">
        <div className="h-3 w-16 skeleton rounded" />
        <div className="h-4 w-full skeleton rounded" />
        <div className="h-4 w-3/4 skeleton rounded" />
        <div className="mt-2 h-5 w-20 skeleton rounded" />
      </div>
    </div>
  );
}
