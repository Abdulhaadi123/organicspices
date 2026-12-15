import type { Metadata } from "next";
import { Coupons } from "@/components/admin/Coupons";

export const metadata: Metadata = { title: "Coupons" };
export default function Page() {
  return <Coupons />;
}
