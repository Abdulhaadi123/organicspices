import type { Metadata } from "next";
import { Inventory } from "@/components/admin/Inventory";

export const metadata: Metadata = { title: "Stock and prices" };
export default function Page() {
  return <Inventory />;
}
