import { StoreChrome } from "@/components/shell/StoreChrome";
import { ensureShop } from "@/server/shop";

export default async function StoreLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await ensureShop();
  return <StoreChrome>{children}</StoreChrome>;
}
