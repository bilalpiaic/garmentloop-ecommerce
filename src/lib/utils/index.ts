export { cn } from "./cn";

/**
 * Format price in PKR
 * @param amount - Amount in PKR (integer, no decimals)
 * @returns Formatted price string
 */
export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format price with symbol only (Rs.)
 * @param amount - Amount in PKR
 * @returns Formatted price string with Rs. prefix
 */
export function formatPriceShort(amount: number): string {
  return `Rs. ${amount.toLocaleString("en-PK")}`;
}

/**
 * Calculate discount percentage
 * @param originalPrice - Original price
 * @param salePrice - Sale price
 * @returns Discount percentage rounded to nearest integer
 */
export function calculateDiscount(
  originalPrice: number,
  salePrice: number
): number {
  if (originalPrice <= 0 || salePrice >= originalPrice) return 0;
  return Math.round(((originalPrice - salePrice) / originalPrice) * 100);
}

/**
 * Slugify a string
 * @param text - Text to slugify
 * @returns URL-safe slug
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Generate order number
 * @returns Order number in format GL-YYYYMMDD-XXXXX
 */
export function generateOrderNumber(): string {
  const date = new Date();
  const dateStr =
    date.getFullYear().toString() +
    (date.getMonth() + 1).toString().padStart(2, "0") +
    date.getDate().toString().padStart(2, "0");
  const random = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `GL-${dateStr}-${random}`;
}

/**
 * Truncate text with ellipsis
 * @param text - Text to truncate
 * @param maxLength - Maximum length
 * @returns Truncated text
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + "...";
}

/**
 * Validate Pakistan phone number
 * @param phone - Phone number to validate
 * @returns True if valid Pakistan phone number
 */
export function isValidPakistanPhone(phone: string): boolean {
  // Pakistan phone: +92 3XX XXXXXXX or 03XX XXXXXXX
  const regex = /^(\+92|0)?3[0-9]{9}$/;
  return regex.test(phone.replace(/[\s-]/g, ""));
}

/**
 * Format Pakistan phone number
 * @param phone - Phone number to format
 * @returns Formatted phone number
 */
export function formatPakistanPhone(phone: string): string {
  const cleaned = phone.replace(/[\s-]/g, "");
  if (cleaned.startsWith("+92")) {
    return cleaned.replace(/^(\+92)(3)(\d{2})(\d{7})$/, "$1 $2$3 $4");
  }
  if (cleaned.startsWith("0")) {
    return cleaned.replace(/^(0)(3)(\d{2})(\d{7})$/, "$1$2$3 $4");
  }
  return phone;
}

/**
 * Get initials from name
 * @param name - Full name
 * @returns Initials (max 2 characters)
 */
export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Debounce function
 * @param fn - Function to debounce
 * @param delay - Delay in milliseconds
 * @returns Debounced function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Sleep for specified milliseconds
 * @param ms - Milliseconds to sleep
 * @returns Promise that resolves after delay
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
