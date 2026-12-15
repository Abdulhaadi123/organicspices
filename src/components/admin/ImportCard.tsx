"use client";

import { useState } from "react";
import { adminApi, type ImportResult } from "@/lib/admin/api";
import { Card, SmallButton } from "./ui";

/**
 * Copies the catalogue built into the shop (products, shelves, collections, settings) into the database, so it can be
 * edited here. Until it has been done the shop keeps showing the built-in catalogue, so nothing is ever empty.
 */
export function ImportCard({ onDone }: { onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ImportResult | null>(null);

  async function run() {
    setBusy(true);
    setError("");
    const res = await adminApi.importStarter({ stock: 50, overwrite: false });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setResult(res.data.result);
    onDone();
  }

  if (result) {
    return (
      <Card title="Starter data imported">
        <p className="text-[0.95rem]">
          {result.products.created} products, {result.categories.created} shelves, {result.collections.created} collections and {result.coupons.created} sample coupons were added. You can now edit all of it from this admin.
        </p>
        <p className="mt-2 text-sm text-muted">Each size starts with a stock of 50 as a sample. Set the real numbers under Stock.</p>
      </Card>
    );
  }
  return (
    <Card title="Bring the shop into the admin">
      <p className="max-w-[64ch] text-[0.95rem]">
        The shop is showing its built-in products. Import them once and every product, shelf, collection and page text becomes editable here. Nothing on the shop changes when you import, and running it again never overwrites what you edited.
      </p>
      {error && (
        <p role="alert" className="mt-3 text-sm font-semibold text-chilli-deep">
          {error}
        </p>
      )}
      <SmallButton tone="red" onClick={run} disabled={busy} className="mt-4">
        {busy ? "Importing, this takes a few seconds" : "Import starter data"}
      </SmallButton>
    </Card>
  );
}
