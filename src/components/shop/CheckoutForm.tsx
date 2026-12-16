"use client";

/** One page checkout: contact, address, delivery, payment. Nothing is sent anywhere until a backend exists. */
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { ShoppingBag } from "lucide-react";
import { BRAND } from "@/data/brand";
import { useHydrated } from "@/hooks/useHydrated";
import { api } from "@/lib/api";
import { PROVINCES, checkoutSchema, newOrderRef, readForm } from "@/lib/commerce/order";
import type { ServerOrder } from "@/lib/commerce/orders";
import type { DeliveryMethod } from "@/lib/commerce/pricing";
import { formatPKR } from "@/lib/format";
import { cn } from "@/lib/cn";
import { useCartStore } from "@/store/useCartStore";
import { useCouponStore } from "@/store/useCouponStore";
import { useShopperStore } from "@/store/useShopperStore";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { TotalRows } from "./CartLines";
import { CouponBox } from "./CouponBox";
import { useBagTotals } from "./useTotals";

function Step({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="panel p-4 sm:p-6">
      <legend className="sr-only">{title}</legend>
      <h2 className="h-sub mb-4">{title}</h2>
      {children}
    </fieldset>
  );
}

function Choice({ name, value, checked, onChange, title, text, aside, disabled }: { name: string; value: string; checked: boolean; onChange: () => void; title: string; text: string; aside?: string; disabled?: boolean }) {
  return (
    <label className={cn("flex items-start gap-3 rounded-lg border-[1.5px] p-3.5", checked ? "border-ink bg-ink/5" : "border-[#cfc8bd]", disabled ? "opacity-55" : "cursor-pointer")}>
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} disabled={disabled} className="mt-1 h-4 w-4 accent-chilli" />
      <span className="flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-muted">{text}</span>
      </span>
      {aside && <span className="tnum font-bold">{aside}</span>}
    </label>
  );
}

export function CheckoutForm() {
  const hydrated = useHydrated();
  const router = useRouter();
  const { lines, clear } = useCartStore();
  const { profile, addresses, addOrder } = useShopperStore();
  const [method, setMethod] = useState<DeliveryMethod>("standard");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [addressId, setAddressId] = useState("");
  const [placing, setPlacing] = useState(false);
  const [formError, setFormError] = useState("");
  const requestId = useRef<string | null>(null);
  const { totals, coupon } = useBagTotals(method);

  if (!hydrated) return <div className="min-h-[60vh]" />;

  if (!totals.items.length && !placing)
    return (
      <EmptyState icon={<ShoppingBag className="h-6 w-6" />} title="There is nothing to check out" text="Your bag is empty. Add a product and come back here to place your order.">
        <Link href="/shop" className="btn btn-primary">
          Shop all products
        </Link>
      </EmptyState>
    );

  const saved = addresses.find((a) => a.id === addressId) ?? addresses[0];

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const result = readForm(checkoutSchema, new FormData(form));
    if (result.errors) {
      setErrors(result.errors);
      // focus the first problem as it appears on the page, not in the order the rules were written
      const first = ([...form.elements] as HTMLInputElement[]).find((el) => el.name && el.name in result.errors)?.name ?? Object.keys(result.errors)[0];
      (form.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    setErrors({});
    setFormError("");
    setPlacing(true);

    // not connected to a database yet: the order is kept on this device only
    if (!BRAND.live) {
      const order = { ref: newOrderRef(), placedAt: new Date().toISOString(), customer: result.values, method, lines };
      addOrder(order);
      clear();
      router.push(`/order-confirmation?ref=${order.ref}`);
      return;
    }

    // one id per checkout, so a double click or a retry places the order once
    requestId.current ??= crypto.randomUUID();
    const res = await api<{ order: ServerOrder }>("POST", "/api/orders", {
      requestId: requestId.current,
      lines: lines.map((l) => ({ slug: l.slug, size: l.size, quantity: l.quantity })),
      couponCode: coupon?.code ?? null,
      delivery: method,
      customer: result.values,
      expectedTotal: totals.total,
    });
    if (!res.ok) {
      setPlacing(false);
      if (res.code === "price-changed") {
        requestId.current = null;
        setFormError("A price or the delivery charge changed while you were shopping. We have updated your bag. Please check the total and place the order again.");
        router.refresh();
        return;
      }
      if (res.fields) {
        const mapped: Record<string, string> = {};
        for (const [k, v] of Object.entries(res.fields)) mapped[k.replace(/^customer\./, "")] = v;
        setErrors(mapped);
      }
      setFormError(res.error);
      return;
    }
    const placed = res.data.order;
    addOrder({ ref: placed.number, placedAt: placed.createdAt, customer: result.values, method, lines, server: placed });
    clear();
    useCouponStore.getState().clear();
    router.push(`/order-confirmation?ref=${placed.number}`);
  };

  const standardFee = totals.subtotal >= BRAND.delivery.freeFrom ? "Free" : formatPKR(BRAND.delivery.standard);

  return (
    <form onSubmit={submit} noValidate className="grid items-start gap-6 lg:grid-cols-[1fr_24rem] lg:gap-10">
      <div className="space-y-4">
        {!profile && (
          <p className="rounded-lg bg-mist px-4 py-3 text-sm">
            Have an account?{" "}
            <Link href="/login?next=/checkout" className="link">
              Log in
            </Link>{" "}
            to use your saved details, or continue as a guest.
          </p>
        )}
        <Step title="Contact">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Mobile number" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="0300 1234567" defaultValue={saved?.phone ?? profile?.phone} error={errors.phone} hint="Used for delivery updates." />
            <Input label="Email" name="email" type="email" autoComplete="email" optional defaultValue={profile?.email} error={errors.email} />
          </div>
        </Step>

        <Step title="Delivery address">
          {addresses.length > 0 && (
            <div className="mb-4">
              <label className="label" htmlFor="saved-address">
                Use a saved address
              </label>
              <select id="saved-address" className="field" value={saved?.id} onChange={(e) => setAddressId(e.target.value)}>
                {addresses.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}: {a.address}, {a.city}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div key={saved?.id ?? "new"} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input label="Full name" name="name" autoComplete="name" defaultValue={saved?.name ?? profile?.name} error={errors.name} />
            </div>
            <div className="sm:col-span-2">
              <Input label="Address" name="address" autoComplete="street-address" placeholder="House number, street and area" defaultValue={saved?.address} error={errors.address} />
            </div>
            <Input label="City" name="city" autoComplete="address-level2" defaultValue={saved?.city} error={errors.city} />
            <Select label="Province or territory" name="province" autoComplete="address-level1" defaultValue={saved?.province ?? ""} error={errors.province}>
              <option value="" disabled>
                Choose one
              </option>
              {PROVINCES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </Select>
            <Input label="Postcode" name="postcode" inputMode="numeric" autoComplete="postal-code" optional defaultValue={saved?.postcode} error={errors.postcode} />
            <div className="sm:col-span-2">
              <Textarea label="Delivery note" name="notes" optional placeholder="A landmark or the best time to deliver" error={errors.notes} />
            </div>
          </div>
        </Step>

        <Step title="Delivery method">
          <div className="space-y-2.5">
            <Choice name="delivery" value="standard" checked={method === "standard"} onChange={() => setMethod("standard")} title="Standard delivery" text={BRAND.eta.standard} aside={standardFee} />
            <Choice name="delivery" value="express" checked={method === "express"} onChange={() => setMethod("express")} title="Express delivery" text={BRAND.eta.express} aside={formatPKR(BRAND.delivery.express)} />
          </div>
        </Step>

        <Step title="Payment">
          <div className="space-y-2.5">
            <Choice name="payment" value="cod" checked onChange={() => {}} title="Cash on delivery" text="Pay the rider when your parcel arrives." />
            <Choice name="payment" value="card" checked={false} onChange={() => {}} disabled title="Debit or credit card" text="Not yet available." />
          </div>
        </Step>
      </div>

      <aside className="panel p-5 lg:sticky lg:top-24" aria-label="Order summary">
        <h2 className="h-sub mb-3">Order summary</h2>
        <ul className="mb-4 max-h-72 space-y-3 overflow-y-auto">
          {totals.items.map((i) => (
            <li key={i.key} className="flex items-center gap-3 text-sm">
              <span className="relative h-14 w-11 shrink-0 overflow-hidden rounded-md bg-mist">
                <Image src={i.product.images[0].src} alt="" fill sizes="44px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{i.product.name}</span>
                <span className="text-muted">
                  {i.variant.label} × {i.quantity}
                </span>
              </span>
              <span className="tnum font-semibold">{formatPKR(i.total)}</span>
            </li>
          ))}
        </ul>
        <div className="mb-4">
          <CouponBox totals={totals} coupon={coupon} />
        </div>
        <TotalRows totals={totals} couponCode={coupon?.code} />
        {formError && (
          <p role="alert" className="mt-4 rounded-md bg-[#f9e3df] px-3 py-2 text-sm font-semibold text-chilli-deep">
            {formError}
          </p>
        )}
        <button type="submit" className="btn btn-primary mt-5 w-full" disabled={placing}>
          {placing ? "Placing order…" : "Place order"}
        </button>
        {BRAND.preview && !BRAND.live && <p className="mt-3 text-sm text-muted">This is a preview store. Your order is saved on this device only and nothing is sent.</p>}
        {BRAND.preview && BRAND.live && <p className="mt-3 text-sm text-muted">Preview store: prices are examples.</p>}
        <p className="mt-2 text-sm text-muted">
          By placing an order you agree to the{" "}
          <Link href="/terms" className="underline">
            terms
          </Link>{" "}
          and{" "}
          <Link href="/returns" className="underline">
            returns policy
          </Link>
          .
        </p>
      </aside>
    </form>
  );
}
