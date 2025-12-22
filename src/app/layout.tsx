import { Inter } from "next/font/google";

import type { Metadata, Viewport } from "next";

import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "GarmentLoop - Fashion E-Commerce",
    template: "%s | GarmentLoop",
  },
  description:
    "Shop the latest fashion trends in Pakistan. Jackets, hoodies, sweatshirts, and more with fast delivery across Pakistan.",
  keywords: [
    "fashion",
    "clothing",
    "jackets",
    "hoodies",
    "sweatshirts",
    "Pakistan",
    "online shopping",
    "PKR",
  ],
  authors: [{ name: "GarmentLoop" }],
  creator: "GarmentLoop",
  publisher: "GarmentLoop",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ),
  openGraph: {
    type: "website",
    locale: "en_PK",
    url: "/",
    siteName: "GarmentLoop",
    title: "GarmentLoop - Fashion E-Commerce",
    description:
      "Shop the latest fashion trends in Pakistan. Jackets, hoodies, sweatshirts, and more.",
  },
  twitter: {
    card: "summary_large_image",
    title: "GarmentLoop - Fashion E-Commerce",
    description:
      "Shop the latest fashion trends in Pakistan. Jackets, hoodies, sweatshirts, and more.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
