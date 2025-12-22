import { ChevronRight, Star, Truck, RotateCcw, Shield } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProductCard, ProductCardSkeleton } from "@/components/storefront";
import { AddToCartButton } from "@/components/storefront/add-to-cart-button";
import { FitIndicator } from "@/components/storefront/fit-indicator";
import { ImageGallery, ImageGallerySkeleton } from "@/components/storefront/image-gallery";
import { SizeChartModal } from "@/components/storefront/size-chart-modal";
import { prisma } from "@/lib/db";
import { getProductBySlug, getRelatedProducts } from "@/lib/db/queries/products";
import { formatPriceShort, calculateDiscount } from "@/lib/utils";
import { cn } from "@/lib/utils/cn";

import type { Metadata } from "next";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: "Product Not Found" };
  }

  return {
    title: `${product.name} | GarmentLoop`,
    description: product.description || `Buy ${product.name} at GarmentLoop Pakistan`,
    openGraph: {
      images: product.images[0]?.url ? [product.images[0].url] : [],
    },
  };
}

export const revalidate = 60; // Revalidate every minute

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  // Get unique sizes and colors
  const sizes = [...new Set(product.variants.map((v) => v.size))];
  const colors = [...new Set(product.variants.map((v) => v.color))];

  // Get price range
  const prices = product.variants.map((v) => v.priceBase);
  const salePrices = product.variants.filter((v) => v.priceSale).map((v) => v.priceSale!);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const hasSale = salePrices.length > 0;
  const salePrice = hasSale ? Math.min(...salePrices) : null;
  const discountPercent = hasSale ? calculateDiscount(minPrice, salePrice!) : 0;

  // Get size chart and parse measurements
  const sizeChartData = await prisma.sizeChart.findFirst({
    where: { categoryId: product.category.id },
  });

  const sizeChart = sizeChartData ? {
    id: sizeChartData.id,
    unit: sizeChartData.unit,
    measurements: JSON.parse(sizeChartData.measurements) as Record<string, Record<string, number>>,
  } : null;

  return (
    <div className="container-wide py-8">
      {/* Breadcrumbs */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="h-4 w-4" />
        <Link href="/products" className="hover:text-foreground">
          Products
        </Link>
        <ChevronRight className="h-4 w-4" />
        <Link
          href={`/categories/${product.category.slug}`}
          className="hover:text-foreground"
        >
          {product.category.name}
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="text-foreground">{product.name}</span>
      </nav>

      {/* Product Content */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image Gallery */}
        <Suspense fallback={<ImageGallerySkeleton />}>
          <ImageGallery
            images={product.images}
            productName={product.name}
          />
        </Suspense>

        {/* Product Info */}
        <div className="flex flex-col">
          {/* Category */}
          <Link
            href={`/categories/${product.category.slug}`}
            className="text-sm text-muted-foreground hover:text-primary"
          >
            {product.category.name}
          </Link>

          {/* Name */}
          <h1 className="mt-2 text-3xl font-bold">{product.name}</h1>

          {/* Rating */}
          {product.reviewCount > 0 && (
            <div className="mt-2 flex items-center gap-2">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      "h-4 w-4",
                      i < Math.round(product.averageRating)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-muted-foreground"
                    )}
                  />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">
                {product.averageRating} ({product.reviewCount} reviews)
              </span>
            </div>
          )}

          {/* Price */}
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-bold">
              {formatPriceShort(salePrice || minPrice)}
              {minPrice !== maxPrice && !hasSale && (
                <span className="text-lg font-normal text-muted-foreground">
                  {" "}- {formatPriceShort(maxPrice)}
                </span>
              )}
            </span>
            {hasSale ? <>
                <span className="text-xl text-muted-foreground line-through">
                  {formatPriceShort(minPrice)}
                </span>
                <span className="badge badge-error">{discountPercent}% OFF</span>
              </> : null}
          </div>

          {/* Fit Type */}
          <div className="mt-4">
            <FitIndicator fitType={product.fitType} />
          </div>

          {/* Description */}
          <p className="mt-4 text-muted-foreground">{product.description}</p>

          {/* Variant Selection */}
          <div className="mt-6 space-y-6">
            {/* Color Selection */}
            {colors.length > 0 && (
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Color: <span className="font-normal text-muted-foreground">Select a color</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.variants
                    .filter((v, i, arr) => arr.findIndex((x) => x.color === v.color) === i)
                    .map((variant) => (
                      <button
                        key={variant.color}
                        className="group relative h-10 w-10 rounded-full border-2 border-transparent hover:border-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                        style={{ backgroundColor: variant.colorHex || "#ccc" }}
                        title={variant.color}
                      >
                        <span className="sr-only">{variant.color}</span>
                      </button>
                    ))}
                </div>
              </div>
            )}

            {/* Size Selection */}
            {sizes.length > 0 && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-medium">
                    Size: <span className="font-normal text-muted-foreground">Select a size</span>
                  </label>
                  {sizeChart ? <SizeChartModal
                      categoryName={product.category.name}
                      sizeChart={sizeChart}
                    /> : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => {
                    const variant = product.variants.find((v) => v.size === size);
                    const inStock = variant ? variant.inStock : false;

                    return (
                      <button
                        key={size}
                        disabled={!inStock}
                        className={cn(
                          "min-w-[3rem] rounded-md border px-4 py-2 text-sm font-medium transition-colors",
                          inStock
                            ? "hover:border-primary hover:bg-primary/10"
                            : "cursor-not-allowed opacity-50 line-through"
                        )}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity & Add to Cart */}
            <div className="flex gap-4">
              <AddToCartButton
                productId={product.id}
                productName={product.name}
                productSlug={product.slug}
                productImage={product.images[0]?.url || ""}
                variants={product.variants}
              />
            </div>
          </div>

          {/* Trust Badges */}
          <div className="mt-8 grid grid-cols-3 gap-4 rounded-lg border p-4">
            <div className="flex flex-col items-center text-center">
              <Truck className="h-6 w-6 text-primary" />
              <span className="mt-1 text-xs">Free Shipping</span>
              <span className="text-2xs text-muted-foreground">Over Rs. 3,000</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <RotateCcw className="h-6 w-6 text-primary" />
              <span className="mt-1 text-xs">Easy Returns</span>
              <span className="text-2xs text-muted-foreground">7-day policy</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <Shield className="h-6 w-6 text-primary" />
              <span className="mt-1 text-xs">Secure Payment</span>
              <span className="text-2xs text-muted-foreground">JazzCash/EasyPaisa</span>
            </div>
          </div>

          {/* Product Details */}
          <div className="mt-8 space-y-4">
            <h2 className="text-lg font-semibold">Product Details</h2>
            <dl className="grid gap-2 text-sm">
              {product.material ? <>
                  <dt className="font-medium">Material</dt>
                  <dd className="text-muted-foreground">{product.material}</dd>
                </> : null}
              {product.careInstructions ? <>
                  <dt className="font-medium">Care Instructions</dt>
                  <dd className="text-muted-foreground">{product.careInstructions}</dd>
                </> : null}
              {(() => {
                const tags = JSON.parse(product.tags || "[]") as string[];
                return tags.length > 0 ? (
                  <>
                    <dt className="font-medium">Tags</dt>
                    <dd className="flex flex-wrap gap-1">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-muted px-2 py-0.5 text-xs"
                        >
                          {tag}
                        </span>
                      ))}
                    </dd>
                  </>
                ) : null;
              })()}
            </dl>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      {product.reviews.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-2xl font-bold">Customer Reviews</h2>
          <div className="space-y-6">
            {product.reviews.map((review) => (
              <div key={review.id} className="border-b pb-6">
                <div className="flex items-center gap-2">
                  <div className="flex">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={cn(
                          "h-4 w-4",
                          i < review.rating
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-muted-foreground"
                        )}
                      />
                    ))}
                  </div>
                  {review.isVerified ? <span className="badge badge-success text-2xs">Verified Purchase</span> : null}
                </div>
                {review.title ? <h3 className="mt-2 font-medium">{review.title}</h3> : null}
                <p className="mt-1 text-muted-foreground">{review.content}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  By {review.customerName} on{" "}
                  {new Date(review.createdAt).toLocaleDateString("en-PK", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Related Products */}
      <section className="mt-16">
        <h2 className="mb-6 text-2xl font-bold">You May Also Like</h2>
        <Suspense fallback={<RelatedProductsSkeleton />}>
          <RelatedProducts
            productId={product.id}
            categoryId={product.category.id}
          />
        </Suspense>
      </section>
    </div>
  );
}

/**
 * Related products section
 */
async function RelatedProducts({
  productId,
  categoryId,
}: {
  productId: string;
  categoryId: string;
}) {
  const products = await getRelatedProducts(productId, categoryId, 4);

  if (products.length === 0) {
    return null;
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={{
            id: product.id,
            name: product.name,
            slug: product.slug,
            categorySlug: "",
            categoryName: "",
            image: product.image,
            minPrice: product.minPrice,
            maxPrice: product.minPrice,
            salePrice: product.salePrice,
            fitType: "REGULAR",
            isFeatured: false,
            hasVariants: false,
            colors: [],
            sizes: [],
          }}
        />
      ))}
    </div>
  );
}

/**
 * Related products skeleton
 */
function RelatedProductsSkeleton() {
  return (
    <div className="product-grid">
      {Array.from({ length: 4 }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
