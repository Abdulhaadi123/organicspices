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
import { JsonLd } from "@/components/seo/JsonLd";
import { BRAND } from "@/data/brand";
import { SITE_URL, absolute } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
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
        <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: BRAND.name, url: SITE_URL, potentialAction: { "@type": "SearchAction", target: `${absolute("/search")}?q={search_term_string}`, "query-input": "required name=search_term_string" } }} />
        <JsonLd data={{ "@context": "https://schema.org", "@type": "Organization", name: BRAND.name, url: SITE_URL, logo: absolute("/icon.svg") }} />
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
