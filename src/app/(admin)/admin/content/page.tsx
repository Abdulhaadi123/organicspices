import type { Metadata } from "next";
import { Content } from "@/components/admin/Content";

export const metadata: Metadata = { title: "Pages and text" };
export default function Page() {
  return <Content />;
}
