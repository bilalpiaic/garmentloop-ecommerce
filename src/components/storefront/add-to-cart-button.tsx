"use client";

import { Minus, Plus, ShoppingBag, Loader2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { useCartStore } from "@/stores/cart";

interface ProductVariant {
  id: string;
  sku: string;
  size: string;
  color: string;
  colorHex: string | null;
  priceBase: number;
  priceSale: number | null;
  inventory: number;
  inStock: boolean;
}

interface AddToCartButtonProps {
  productId: string;
  productName: string;
  productSlug: string;
  productImage: string;
  variants: ProductVariant[];
  className?: string;
}

/**
 * Add to cart button with quantity selector
 */
export function AddToCartButton({
  productId,
  productName,
  productSlug,
  productImage,
  variants,
  className,
}: AddToCartButtonProps) {
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addItem = useCartStore((state) => state.addItem);

  // Get unique sizes and colors
  const sizes = [...new Set(variants.map((v) => v.size))];
  const colors = [...new Set(variants.map((v) => v.color))];

  // Find selected variant
  const selectedVariant = variants.find(
    (v) =>
      (selectedSize ? v.size === selectedSize : true) &&
      (selectedColor ? v.color === selectedColor : true)
  );

  // Check if we have enough inventory
  const maxQuantity = selectedVariant?.inventory || 0;
  const isInStock = selectedVariant?.inStock || false;

  const handleAddToCart = async () => {
    // Validate selection
    if (sizes.length > 1 && !selectedSize) {
      setError("Please select a size");
      return;
    }
    if (colors.length > 1 && !selectedColor) {
      setError("Please select a color");
      return;
    }
    if (!selectedVariant) {
      setError("Please select a variant");
      return;
    }
    if (!isInStock) {
      setError("This variant is out of stock");
      return;
    }

    setError(null);
    setIsAdding(true);

    try {
      // Add to cart (using Zustand store)
      addItem({
        variantId: selectedVariant.id,
        quantity,
        product: {
          id: productId,
          name: productName,
          slug: productSlug,
          image: productImage,
        },
        variant: {
          size: selectedVariant.size,
          color: selectedVariant.color,
          priceBase: selectedVariant.priceBase,
          priceSale: selectedVariant.priceSale,
        },
      });

      // Reset quantity
      setQuantity(1);
    } catch {
      setError("Failed to add to cart. Please try again.");
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className={cn("space-y-4", className)}>
      {/* Size Selection (if not already selected via page) */}
      {sizes.length > 1 && (
        <div>
          <label className="mb-2 block text-sm font-medium">Size</label>
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => {
              const variant = variants.find((v) => v.size === size);
              const inStock = variant?.inStock || false;

              return (
                <button
                  key={size}
                  onClick={() => {
                    setSelectedSize(size);
                    setError(null);
                  }}
                  disabled={!inStock}
                  className={cn(
                    "min-w-[3rem] rounded-md border px-4 py-2 text-sm font-medium transition-colors",
                    selectedSize === size
                      ? "border-primary bg-primary text-primary-foreground"
                      : inStock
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

      {/* Color Selection (if not already selected via page) */}
      {colors.length > 1 && (
        <div>
          <label className="mb-2 block text-sm font-medium">
            Color: {selectedColor || "Select a color"}
          </label>
          <div className="flex flex-wrap gap-2">
            {variants
              .filter((v, i, arr) => arr.findIndex((x) => x.color === v.color) === i)
              .map((variant) => (
                <button
                  key={variant.color}
                  onClick={() => {
                    setSelectedColor(variant.color);
                    setError(null);
                  }}
                  className={cn(
                    "relative h-10 w-10 rounded-full border-2 transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
                    selectedColor === variant.color
                      ? "border-primary ring-2 ring-primary ring-offset-2"
                      : "border-transparent hover:border-muted-foreground/30"
                  )}
                  style={{ backgroundColor: variant.colorHex || "#ccc" }}
                  title={variant.color}
                >
                  <span className="sr-only">{variant.color}</span>
                </button>
              ))}
          </div>
        </div>
      )}

      {/* Quantity Selector */}
      <div>
        <label className="mb-2 block text-sm font-medium">Quantity</label>
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-md border">
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 rounded-r-none"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
            >
              <Minus className="h-4 w-4" />
              <span className="sr-only">Decrease quantity</span>
            </Button>
            <span className="w-12 text-center font-medium">{quantity}</span>
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 rounded-l-none"
              onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
              disabled={quantity >= maxQuantity}
            >
              <Plus className="h-4 w-4" />
              <span className="sr-only">Increase quantity</span>
            </Button>
          </div>
          {maxQuantity > 0 && maxQuantity <= 5 && (
            <span className="text-sm text-muted-foreground">
              Only {maxQuantity} left!
            </span>
          )}
        </div>
      </div>

      {/* Error Message */}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {/* Add to Cart Button */}
      <Button
        size="lg"
        className="w-full"
        onClick={handleAddToCart}
        disabled={isAdding || !isInStock}
      >
        {isAdding ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Adding...
          </>
        ) : !isInStock ? (
          "Out of Stock"
        ) : (
          <>
            <ShoppingBag className="mr-2 h-5 w-5" />
            Add to Cart
          </>
        )}
      </Button>
    </div>
  );
}
