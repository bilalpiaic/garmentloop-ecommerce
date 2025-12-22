"use client";

import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { useCartStore, useUIStore } from "@/stores";

/**
 * Main header component for storefront
 */
export function Header() {
  const { data: session } = useSession();
  const { isMobileMenuOpen, setMobileMenuOpen, setSearchOpen } = useUIStore();
  const itemCount = useCartStore((state) => state.itemCount());
  const setCartOpen = useCartStore((state) => state.setIsOpen);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container-wide">
        <div className="flex h-16 items-center justify-between">
          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>

          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-xl font-bold text-primary">GarmentLoop</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex md:items-center md:space-x-6">
            <NavLink href="/products">All Products</NavLink>
            <NavLink href="/categories/jackets">Jackets</NavLink>
            <NavLink href="/categories/hoodies">Hoodies</NavLink>
            <NavLink href="/categories/sweatshirts">Sweatshirts</NavLink>
            <NavLink href="/categories/t-shirts">T-Shirts</NavLink>
          </nav>

          {/* Actions */}
          <div className="flex items-center space-x-2">
            {/* Search */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </Button>

            {/* Account */}
            <Link href={session ? "/account" : "/login"}>
              <Button variant="ghost" size="icon" aria-label="Account">
                <User className="h-5 w-5" />
              </Button>
            </Link>

            {/* Cart */}
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={() => setCartOpen(true)}
              aria-label={`Cart with ${itemCount} items`}
            >
              <ShoppingBag className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                  {itemCount > 9 ? "9+" : itemCount}
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <MobileMenu isOpen={isMobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
      </div>
    </header>
  );
}

/**
 * Navigation link component
 */
function NavLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
        className
      )}
    >
      {children}
    </Link>
  );
}

/**
 * Mobile menu component
 */
function MobileMenu({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="border-t py-4 md:hidden">
      <nav className="flex flex-col space-y-4">
        <MobileNavLink href="/products" onClick={onClose}>
          All Products
        </MobileNavLink>
        <MobileNavLink href="/categories/jackets" onClick={onClose}>
          Jackets
        </MobileNavLink>
        <MobileNavLink href="/categories/hoodies" onClick={onClose}>
          Hoodies
        </MobileNavLink>
        <MobileNavLink href="/categories/sweatshirts" onClick={onClose}>
          Sweatshirts
        </MobileNavLink>
        <MobileNavLink href="/categories/t-shirts" onClick={onClose}>
          T-Shirts
        </MobileNavLink>
      </nav>
    </div>
  );
}

/**
 * Mobile navigation link
 */
function MobileNavLink({
  href,
  children,
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      className="block px-2 py-1 text-base font-medium text-foreground hover:text-primary"
      onClick={onClick}
    >
      {children}
    </Link>
  );
}
