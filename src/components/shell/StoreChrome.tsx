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

/** Everything around a shop page: the header, the footer, the bag and the pop-ups. The admin does not use it. */
export function StoreChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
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
    </>
  );
}
