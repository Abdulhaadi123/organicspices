import type { Metadata } from "next";
import { CollectionList } from "@/components/home/Collections";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ensureShop } from "@/server/shop";

export const metadata: Metadata = { title: "Collections", description: "Spices grouped by what you are cooking: biryani, chai, everyday curries and tadka." };

export default async function CollectionsPage() {
  await ensureShop();
  return (
    <div className="page section-sm">
      <Breadcrumbs trail={[{ label: "Collections" }]} />
      <h1 className="h-page mt-3">Collections</h1>
      <p className="lead mt-2">Spices grouped by what you are cooking.</p>
      <div className="mt-8">
        <CollectionList />
      </div>
    </div>
  );
}
