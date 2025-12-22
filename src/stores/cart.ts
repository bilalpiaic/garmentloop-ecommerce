"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

/**
 * Cart item type
 */
export interface CartItem {
  variantId: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    slug: string;
    image: string;
  };
  variant: {
    size: string;
    color: string;
    priceBase: number;
    priceSale: number | null;
  };
}

/**
 * Cart state interface
 */
interface CartState {
  items: CartItem[];
  isOpen: boolean;

  // Actions
  addItem: (item: CartItem) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearCart: () => void;
  setIsOpen: (isOpen: boolean) => void;

  // Computed
  itemCount: () => number;
  subtotal: () => number;
  getItem: (variantId: string) => CartItem | undefined;
}

/**
 * Cart store with persistence
 */
export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      addItem: (item) => {
        set((state) => {
          const existingItem = state.items.find(
            (i) => i.variantId === item.variantId
          );

          if (existingItem) {
            // Update quantity if item exists (max 10)
            return {
              items: state.items.map((i) =>
                i.variantId === item.variantId
                  ? { ...i, quantity: Math.min(i.quantity + item.quantity, 10) }
                  : i
              ),
            };
          }

          // Add new item
          return { items: [...state.items, item] };
        });
      },

      removeItem: (variantId) => {
        set((state) => ({
          items: state.items.filter((i) => i.variantId !== variantId),
        }));
      },

      updateQuantity: (variantId, quantity) => {
        if (quantity < 1) {
          get().removeItem(variantId);
          return;
        }

        set((state) => ({
          items: state.items.map((i) =>
            i.variantId === variantId
              ? { ...i, quantity: Math.min(quantity, 10) }
              : i
          ),
        }));
      },

      clearCart: () => {
        set({ items: [] });
      },

      setIsOpen: (isOpen) => {
        set({ isOpen });
      },

      itemCount: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      subtotal: () => {
        return get().items.reduce((total, item) => {
          const price = item.variant.priceSale ?? item.variant.priceBase;
          return total + price * item.quantity;
        }, 0);
      },

      getItem: (variantId) => {
        return get().items.find((i) => i.variantId === variantId);
      },
    }),
    {
      name: "garmentloop-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }), // Only persist items
    }
  )
);

/**
 * Hook to get cart item count (for header badge)
 */
export function useCartItemCount(): number {
  return useCartStore((state) => state.itemCount());
}

/**
 * Hook to get cart subtotal
 */
export function useCartSubtotal(): number {
  return useCartStore((state) => state.subtotal());
}
