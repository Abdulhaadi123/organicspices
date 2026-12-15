import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque/wght.css";
import "@fontsource-variable/figtree/wght.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";
import { ShopHydrator } from "@/components/shell/ShopHydrator";
import { BRAND } from "@/data/brand";
import { toWire } from "@/data/registry";
import { SITE_URL } from "@/lib/site";
import { ensureShop } from "@/server/shop";

export async function generateMetadata(): Promise<Metadata> {
  await ensureShop();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${BRAND.name}: ${BRAND.tagline}`, template: `%s | ${BRAND.name}` },
    description: BRAND.description,
    // keep the preview out of search engines until prices and policies are real
    robots: BRAND.preview ? { index: false, follow: false } : undefined,
  };
}

export const viewport: Viewport = { themeColor: "#f8f5ef", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const data = await ensureShop();
  return (
    <html lang="en">
      <body>
        <ShopHydrator wire={toWire(data)} version={String(data.at)} />
        {children}
      </body>
    </html>
  );
}
