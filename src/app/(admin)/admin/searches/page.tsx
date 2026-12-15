import type { Metadata } from "next";
import { Searches } from "@/components/admin/Searches";

export const metadata: Metadata = { title: "Searches" };
export default function Page() {
  return <Searches />;
}
