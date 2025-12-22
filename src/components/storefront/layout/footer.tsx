import { Facebook, Instagram, Twitter } from "lucide-react";
import Link from "next/link";

/**
 * Footer component for storefront
 */
export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="container-wide py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <span className="text-xl font-bold text-primary">GarmentLoop</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Your destination for premium fashion in Pakistan. Quality garments
              with fast delivery nationwide.
            </p>
            <div className="flex space-x-4">
              <SocialLink href="https://facebook.com" icon={Facebook} label="Facebook" />
              <SocialLink href="https://instagram.com" icon={Instagram} label="Instagram" />
              <SocialLink href="https://twitter.com" icon={Twitter} label="Twitter" />
            </div>
          </div>

          {/* Shop */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">
              Shop
            </h3>
            <ul className="space-y-3">
              <FooterLink href="/products">All Products</FooterLink>
              <FooterLink href="/categories/jackets">Jackets</FooterLink>
              <FooterLink href="/categories/hoodies">Hoodies</FooterLink>
              <FooterLink href="/categories/sweatshirts">Sweatshirts</FooterLink>
              <FooterLink href="/categories/t-shirts">T-Shirts</FooterLink>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">
              Customer Service
            </h3>
            <ul className="space-y-3">
              <FooterLink href="/contact">Contact Us</FooterLink>
              <FooterLink href="/shipping">Shipping Info</FooterLink>
              <FooterLink href="/returns">Returns & Exchanges</FooterLink>
              <FooterLink href="/size-guide">Size Guide</FooterLink>
              <FooterLink href="/faq">FAQs</FooterLink>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">
              Info
            </h3>
            <ul className="space-y-3">
              <FooterLink href="/about">About Us</FooterLink>
              <FooterLink href="/privacy">Privacy Policy</FooterLink>
              <FooterLink href="/terms">Terms of Service</FooterLink>
              <FooterLink href="/track-order">Track Order</FooterLink>
            </ul>
          </div>
        </div>

        {/* Payment & Shipping */}
        <div className="mt-12 border-t pt-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="text-sm text-muted-foreground">
              <span className="font-medium">Payment Methods:</span> JazzCash,
              EasyPaisa, Bank Transfer, Cash on Delivery
            </div>
            <div className="text-sm text-muted-foreground">
              <span className="font-medium">Shipping:</span> TCS, Leopards
              Courier - Nationwide Delivery
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 border-t pt-8 text-center text-sm text-muted-foreground">
          <p>
            © {new Date().getFullYear()} GarmentLoop. All rights reserved.
            Made with ❤️ in Pakistan.
          </p>
        </div>
      </div>
    </footer>
  );
}

/**
 * Footer link component
 */
function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        {children}
      </Link>
    </li>
  );
}

/**
 * Social media link component
 */
function SocialLink({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-muted-foreground transition-colors hover:text-foreground"
      aria-label={label}
    >
      <Icon className="h-5 w-5" />
    </a>
  );
}
