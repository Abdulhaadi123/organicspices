import type { Metadata } from "next";
import { Categories } from "@/components/admin/Categories";

export const metadata: Metadata = { title: "Shelves" };
export default function Page() {
  return <Categories />;
}
