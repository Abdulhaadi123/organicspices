"use client";

import { useCallback, useState } from "react";
import type { ShopSettings } from "@/data/settings";
import { adminApi, useAdminResource } from "@/lib/admin/api";
import { AdminPage, Card, FieldRow, LoadGate, inputCls, useNotice } from "./ui";

export function Settings() {
  const load = useCallback(() => adminApi.settings(), []);
  const { state, reload } = useAdminResource(load);
  return (
    <AdminPage title="Settings" intro="The shop's name, how people reach you, and what delivery costs.">
      <LoadGate state={state} reload={reload}>
        {({ settings }) => <Form initial={settings} />}
      </LoadGate>
    </AdminPage>
  );
}

const num = (v: string) => Math.max(0, Math.round(Number(v.replace(/[^0-9.]/g, "")) || 0));

function Form({ initial }: { initial: ShopSettings }) {
  const [s, setS] = useState<ShopSettings>(initial);
  const [cities, setCities] = useState(initial.expressCities.join(", "));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const notice = useNotice();
  const set = <K extends keyof ShopSettings>(k: K, v: ShopSettings[K]) => setS((x) => ({ ...x, [k]: v }));
  const err = (k: string) => fields[k];

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setFields({});
    const res = await adminApi.saveSettings({ ...s, expressCities: cities.split(",").map((c) => c.trim()).filter(Boolean) });
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      if (res.fields) setFields(res.fields);
      return;
    }
    setS(res.data.settings);
    notice.show("Settings saved. The shop shows them within a minute.");
  }

  return (
    <form onSubmit={save} noValidate className="space-y-6">
      <Card title="The shop">
        <div className="grid gap-4 sm:grid-cols-2">
          <FieldRow label="Shop name" error={err("name")}>
            <input className={inputCls} value={s.name} maxLength={60} onChange={(e) => set("name", e.target.value)} aria-invalid={!!err("name")} />
          </FieldRow>
          <FieldRow label="Short tagline" error={err("tagline")}>
            <input className={inputCls} value={s.tagline} maxLength={100} onChange={(e) => set("tagline", e.target.value)} />
          </FieldRow>
          <FieldRow label="Description for search engines and link previews" className="sm:col-span-2" error={err("description")}>
            <textarea className={inputCls} rows={2} value={s.description} maxLength={300} onChange={(e) => set("description", e.target.value)} />
          </FieldRow>
        </div>
      </Card>

      <Card title="How people reach you">
        <div className="grid gap-4 sm:grid-cols-2">
          <FieldRow label="Email" error={err("email")}>
            <input className={inputCls} type="email" value={s.email} onChange={(e) => set("email", e.target.value)} aria-invalid={!!err("email")} />
          </FieldRow>
          <FieldRow label="Phone" error={err("phone")}>
            <input className={inputCls} value={s.phone} maxLength={40} onChange={(e) => set("phone", e.target.value)} />
          </FieldRow>
          <FieldRow label="WhatsApp number" hint="Digits only with the country code, like 923001234567. Leave empty to hide the WhatsApp link." error={err("whatsapp")}>
            <input className={inputCls} inputMode="numeric" value={s.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} aria-invalid={!!err("whatsapp")} />
          </FieldRow>
          <FieldRow label="Opening hours" error={err("hours")}>
            <input className={inputCls} value={s.hours} maxLength={100} onChange={(e) => set("hours", e.target.value)} placeholder="Monday to Saturday, 10am to 7pm" />
          </FieldRow>
          <FieldRow label="Address" className="sm:col-span-2" error={err("address")}>
            <input className={inputCls} value={s.address} maxLength={200} onChange={(e) => set("address", e.target.value)} />
          </FieldRow>
          {(["instagram", "facebook", "tiktok", "youtube"] as const).map((k) => (
            <FieldRow key={k} label={`${k[0].toUpperCase()}${k.slice(1)} link`} error={err(`social.${k}`)}>
              <input className={inputCls} value={s.social[k]} placeholder="https://" onChange={(e) => set("social", { ...s.social, [k]: e.target.value })} />
            </FieldRow>
          ))}
        </div>
      </Card>

      <Card title="Delivery and returns">
        <div className="grid gap-4 sm:grid-cols-3">
          <FieldRow label="Standard delivery (Rs)" error={err("standardFee")}>
            <input className={inputCls} inputMode="numeric" value={s.standardFee} onChange={(e) => set("standardFee", num(e.target.value))} />
          </FieldRow>
          <FieldRow label="Express delivery (Rs)" error={err("expressFee")}>
            <input className={inputCls} inputMode="numeric" value={s.expressFee} onChange={(e) => set("expressFee", num(e.target.value))} />
          </FieldRow>
          <FieldRow label="Free delivery from (Rs)" hint="0 turns the offer off." error={err("freeFrom")}>
            <input className={inputCls} inputMode="numeric" value={s.freeFrom} onChange={(e) => set("freeFrom", num(e.target.value))} />
          </FieldRow>
          <FieldRow label="Standard delivery time" error={err("standardEta")}>
            <input className={inputCls} value={s.standardEta} maxLength={80} onChange={(e) => set("standardEta", e.target.value)} />
          </FieldRow>
          <FieldRow label="Express delivery time" error={err("expressEta")}>
            <input className={inputCls} value={s.expressEta} maxLength={80} onChange={(e) => set("expressEta", e.target.value)} />
          </FieldRow>
          <FieldRow label="Return days" error={err("returnDays")}>
            <input className={inputCls} inputMode="numeric" value={s.returnDays} onChange={(e) => set("returnDays", num(e.target.value))} />
          </FieldRow>
          <FieldRow label="Cities with express delivery" hint="Separate with commas. Empty means everywhere." className="sm:col-span-3" error={err("expressCities")}>
            <input className={inputCls} value={cities} onChange={(e) => setCities(e.target.value)} placeholder="Lahore, Karachi, Islamabad" />
          </FieldRow>
          <FieldRow label="Show &quot;only a few left&quot; at or below" hint="A size with this much stock or less shows how many are left." error={err("lowStock")}>
            <input className={inputCls} inputMode="numeric" value={s.lowStock} onChange={(e) => set("lowStock", num(e.target.value))} />
          </FieldRow>
        </div>
      </Card>

      <Card title="Launch">
        <label className="flex items-start gap-3">
          <input type="checkbox" className="mt-1 h-5 w-5 accent-[#c3271b]" checked={s.preview} onChange={(e) => set("preview", e.target.checked)} />
          <span>
            <span className="block font-bold">Preview mode</span>
            <span className="block text-sm text-muted">While on, the shop says prices are examples and asks search engines not to list it. Turn it off when the prices and products are final and you are ready to sell.</span>
          </span>
        </label>
      </Card>

      {error && (
        <p role="alert" className="rounded-md bg-[#f9e3df] px-3 py-2 text-sm font-semibold text-chilli-deep">
          {error}
        </p>
      )}
      <button type="submit" className="btn btn-primary" disabled={busy}>
        {busy ? "Saving" : "Save settings"}
      </button>
      {notice.node}
    </form>
  );
}
