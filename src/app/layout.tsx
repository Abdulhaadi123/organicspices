import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque/wght.css";
import "@fontsource-variable/figtree/wght.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";
import { QuickView } from "@/components/product/QuickView";
import { MenuOverlay } from "@/components/shell/MenuOverlay";
import { SiteFooter } from "@/components/shell/SiteFooter";
import { SiteHeader } from "@/components/shell/SiteHeader";
import { SmoothScroll } from "@/components/shell/SmoothScroll";
import { Toaster } from "@/components/shell/Toaster";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { BRAND } from "@/data/brand";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")),
  title: { default: `${BRAND.name}: ${BRAND.tagline}`, template: `%s | ${BRAND.name}` },
  description: BRAND.description,
  // keep the preview out of search engines until prices and policies are real
  robots: BRAND.preview ? { index: false, follow: false } : undefined,
};

export const viewport: Viewport = { themeColor: "#f8f5ef", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="btn btn-primary sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50">
          Skip to content
        </a>
        <SmoothScroll />
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <CartDrawer />
        <MenuOverlay />
        <QuickView />
        <Toaster />
      </body>
    </html>
  );
}
