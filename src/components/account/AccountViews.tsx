"use client";

import Link from "next/link";
import { useState } from "react";
import { MapPin, Package } from "lucide-react";
import { PROVINCES, addressSchema, phoneSchema, readForm } from "@/lib/commerce/order";
import { priceCart } from "@/lib/commerce/pricing";
import { formatPKR } from "@/lib/format";
import { useCartStore } from "@/store/useCartStore";
import { useShopperStore, type SavedAddress } from "@/store/useShopperStore";
import { useUIStore } from "@/store/useUIStore";
import { z } from "zod";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input, Select } from "@/components/ui/Field";

const date = (iso: string) => new Date(iso).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" });

export function Overview() {
  const { profile, orders, addresses, wishlist } = useShopperStore();
  const cards = [
    { href: "/account/orders", title: "Orders", value: orders.length, text: orders[0] ? `Latest: ${orders[0].ref}` : "No orders yet" },
    { href: "/account/addresses", title: "Addresses", value: addresses.length, text: addresses[0]?.city ?? "Add one for faster checkout" },
    { href: "/wishlist", title: "Wishlist", value: wishlist.length, text: "Saved for later" },
  ];
  return (
    <>
      <h2 className="h-section">Hello, {profile?.name.split(" ")[0]}</h2>
      <ul className="mt-5 grid gap-3 sm:grid-cols-3">
        {cards.map((c) => (
          <li key={c.href}>
            <Link href={c.href} className="panel block p-5 hover:border-ink">
              <span className="font-semibold">{c.title}</span>
              <span className="tnum mt-1 block font-display text-3xl font-bold">{c.value}</span>
              <span className="mt-1 block text-sm text-muted">{c.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export function Orders() {
  const orders = useShopperStore((s) => s.orders);
  const add = useCartStore((s) => s.add);

  if (!orders.length)
    return (
      <EmptyState icon={<Package className="h-6 w-6" />} title="No orders yet" text="Orders you place will be listed here with their status.">
        <Link href="/shop" className="btn btn-primary">
          Start shopping
        </Link>
      </EmptyState>
    );

  return (
    <ul className="space-y-3">
      {orders.map((o) => {
        const totals = priceCart(o.lines, o.method);
        return (
          <li key={o.ref} className="panel p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="h-sub">{o.ref}</h2>
                <p className="text-sm text-muted">
                  {date(o.placedAt)}, {totals.count} {totals.count === 1 ? "item" : "items"}
                </p>
              </div>
              <p className="tnum font-bold">{formatPKR(o.server?.total ?? totals.total)}</p>
            </div>
            <p className="mt-2 text-muted">{totals.items.map((i) => `${i.product.name} (${i.variant.label})`).join(", ")}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href={`/track-order?ref=${o.ref}`} className="btn btn-secondary btn-sm">
                Track
              </Link>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => o.lines.forEach((l) => add(l.slug, l.size, l.quantity))}>
                Order again
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function Addresses() {
  const { addresses, saveAddress, removeAddress, profile } = useShopperStore();
  const [editing, setEditing] = useState<SavedAddress | "new" | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const current = editing && editing !== "new" ? editing : undefined;

  if (editing)
    return (
      <form
        noValidate
        className="panel grid gap-4 p-5 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const result = readForm(addressSchema, data);
          if (result.errors) return setErrors(result.errors);
          saveAddress({ ...result.values, id: current?.id ?? crypto.randomUUID(), label: String(data.get("label") || "Home").slice(0, 30) });
          setErrors({});
          setEditing(null);
        }}
      >
        <h2 className="h-sub sm:col-span-2">{current ? "Edit address" : "Add an address"}</h2>
        <Input label="Name for this address" name="label" optional placeholder="Home or office" defaultValue={current?.label} />
        <Input label="Full name" name="name" autoComplete="name" defaultValue={current?.name ?? profile?.name} error={errors.name} />
        <Input label="Mobile number" name="phone" type="tel" autoComplete="tel" defaultValue={current?.phone ?? profile?.phone} error={errors.phone} />
        <Input label="City" name="city" autoComplete="address-level2" defaultValue={current?.city} error={errors.city} />
        <div className="sm:col-span-2">
          <Input label="Address" name="address" autoComplete="street-address" defaultValue={current?.address} error={errors.address} />
        </div>
        <Select label="Province or territory" name="province" defaultValue={current?.province ?? ""} error={errors.province}>
          <option value="" disabled>
            Choose one
          </option>
          {PROVINCES.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </Select>
        <Input label="Postcode" name="postcode" optional inputMode="numeric" defaultValue={current?.postcode} error={errors.postcode} />
        <div className="flex gap-2 sm:col-span-2">
          <button type="submit" className="btn btn-primary">
            Save address
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>
            Cancel
          </button>
        </div>
      </form>
    );

  if (!addresses.length)
    return (
      <EmptyState icon={<MapPin className="h-6 w-6" />} title="No saved addresses" text="Save an address to fill in checkout with one choice.">
        <button type="button" className="btn btn-primary" onClick={() => setEditing("new")}>
          Add an address
        </button>
      </EmptyState>
    );

  return (
    <>
      <ul className="grid gap-3 sm:grid-cols-2">
        {addresses.map((a) => (
          <li key={a.id} className="panel p-5">
            <h2 className="h-sub">{a.label}</h2>
            <p className="mt-1 text-muted">
              {a.name}
              <br />
              {a.address}
              <br />
              {a.city}, {a.province} {a.postcode}
              <br />
              {a.phone}
            </p>
            <div className="mt-3 flex gap-4 text-sm">
              <button type="button" className="link" onClick={() => setEditing(a)}>
                Edit
              </button>
              <button type="button" className="link text-chilli" onClick={() => removeAddress(a.id)}>
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
      <button type="button" className="btn btn-secondary mt-4" onClick={() => setEditing("new")}>
        Add another address
      </button>
    </>
  );
}

const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name."),
  email: z.email("Enter a valid email address."),
  phone: z.union([z.literal(""), phoneSchema]),
});

export function Details() {
  const { profile, updateProfile } = useShopperStore();
  const toast = useUIStore((s) => s.toast);
  const [errors, setErrors] = useState<Record<string, string>>({});

  return (
    <form
      noValidate
      className="panel grid max-w-xl gap-4 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        const result = readForm(profileSchema, new FormData(e.currentTarget));
        if (result.errors) return setErrors(result.errors);
        setErrors({});
        updateProfile(result.values);
        toast("Your details are saved");
      }}
    >
      <h2 className="h-sub">Your details</h2>
      <Input label="Full name" name="name" autoComplete="name" defaultValue={profile?.name} error={errors.name} />
      <Input label="Email" name="email" type="email" autoComplete="email" defaultValue={profile?.email} error={errors.email} />
      <Input label="Mobile number" name="phone" type="tel" autoComplete="tel" optional defaultValue={profile?.phone} error={errors.phone} />
      <button type="submit" className="btn btn-primary justify-self-start">
        Save changes
      </button>
    </form>
  );
}
