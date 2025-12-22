"use client";

import { create } from "zustand";

/**
 * UI state interface
 */
interface UIState {
  // Mobile menu
  isMobileMenuOpen: boolean;
  setMobileMenuOpen: (isOpen: boolean) => void;
  toggleMobileMenu: () => void;

  // Search modal
  isSearchOpen: boolean;
  setSearchOpen: (isOpen: boolean) => void;

  // Size chart modal
  isSizeChartOpen: boolean;
  sizeChartCategory: string | null;
  openSizeChart: (category: string) => void;
  closeSizeChart: () => void;

  // Quick view modal
  isQuickViewOpen: boolean;
  quickViewProductSlug: string | null;
  openQuickView: (productSlug: string) => void;
  closeQuickView: () => void;

  // Toast notifications
  toasts: Toast[];
  addToast: (toast: Omit<Toast, "id">) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

/**
 * Toast notification type
 */
export interface Toast {
  id: string;
  type: "success" | "error" | "warning" | "info";
  title: string;
  message?: string;
  duration?: number;
}

/**
 * Generate unique toast ID
 */
function generateToastId(): string {
  return `toast-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * UI store
 */
export const useUIStore = create<UIState>((set) => ({
  // Mobile menu
  isMobileMenuOpen: false,
  setMobileMenuOpen: (isOpen) => set({ isMobileMenuOpen: isOpen }),
  toggleMobileMenu: () =>
    set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),

  // Search modal
  isSearchOpen: false,
  setSearchOpen: (isOpen) => set({ isSearchOpen: isOpen }),

  // Size chart modal
  isSizeChartOpen: false,
  sizeChartCategory: null,
  openSizeChart: (category) =>
    set({ isSizeChartOpen: true, sizeChartCategory: category }),
  closeSizeChart: () =>
    set({ isSizeChartOpen: false, sizeChartCategory: null }),

  // Quick view modal
  isQuickViewOpen: false,
  quickViewProductSlug: null,
  openQuickView: (productSlug) =>
    set({ isQuickViewOpen: true, quickViewProductSlug: productSlug }),
  closeQuickView: () =>
    set({ isQuickViewOpen: false, quickViewProductSlug: null }),

  // Toast notifications
  toasts: [],
  addToast: (toast) =>
    set((state) => ({
      toasts: [...state.toasts, { ...toast, id: generateToastId() }],
    })),
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
  clearToasts: () => set({ toasts: [] }),
}));

/**
 * Hook to show toast notification
 */
export function useToast() {
  const addToast = useUIStore((state) => state.addToast);
  const removeToast = useUIStore((state) => state.removeToast);

  return {
    success: (title: string, message?: string) =>
      addToast({ type: "success", title, message, duration: 3000 }),
    error: (title: string, message?: string) =>
      addToast({ type: "error", title, message, duration: 5000 }),
    warning: (title: string, message?: string) =>
      addToast({ type: "warning", title, message, duration: 4000 }),
    info: (title: string, message?: string) =>
      addToast({ type: "info", title, message, duration: 3000 }),
    dismiss: removeToast,
  };
}
