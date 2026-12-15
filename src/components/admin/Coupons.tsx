"use client";

import { useCallback, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { adminApi, useAdminResource, type CouponForm, type CouponRow } from "@/lib/admin/api";
import { formatDate } from "@/lib/admin/format";
import { formatPKR } from "@/lib/format";
import { AdminPage, Card, ConfirmDialog, Dialog, FieldRow, LoadGate, Pill, SmallButton, inputCls, rowCls, tableWrap, td, th, useNotice } from "./ui";

const blank: CouponForm = { code: "", label: "", type: "percent", value: 10, minSubtotal: 0, maxDiscount: null, active: true, usageLimit: null, expiresAt: null };

const describe = (c: CouponRow) => (c.type === "percent" ? `${c.value}% off${c.maxDiscount ? `, up to ${formatPKR(c.maxDiscount)}` : ""}` : c.type === "fixed" ? `${formatPKR(c.value)} off` : "Free delivery");
const state = (c: CouponRow): { tone: "good" | "neutral" | "bad"; text: string } => {
  if (!c.active) return { tone: "neutral", text: "Switched off" };
  if (c.expiresAt && c.expiresAt < new Date().toISOString().slice(0, 10)) return { tone: "bad", text: "Ended" };
  if (c.usageLimit !== undefined && c.usageCount >= c.usageLimit) return { tone: "bad", text: "Used up" };
  return { tone: "good", text: "Working" };
};

export function Coupons() {
  const load = useCallback(() => adminApi.coupons(), []);
  const { state: res, reload, mutate } = useAdminResource(load);
  const [editing, setEditing] = useState<CouponRow | "new" | null>(null);
  const [removing, setRemoving] = useState<CouponRow | null>(null);
  const [busy, setBusy] = useState(false);
  const notice = useNotice();

  async function toggle(c: CouponRow) {
    const r = await adminApi.updateCoupon(c.code, { active: !c.active });
    if (!r.ok) return notice.show(r.error, true);
    mutate((d) => ({ coupons: d.coupons.map((x) => (x.code === c.code ? r.data.coupon : x)) }));
  }
  async function remove() {
    if (!removing) return;
    setBusy(true);
    const r = await adminApi.removeCoupon(removing.code);
    setBusy(false);
    if (!r.ok) notice.show(r.error, true);
    else {
      mutate((d) => ({ coupons: d.coupons.filter((x) => x.code !== removing.code) }));
      notice.show("Coupon deleted.");
    }
    setRemoving(null);
  }

  return (
    <AdminPage
      title="Coupons"
      intro="Codes shoppers type in the bag. A percentage, an amount off, or free delivery."
      actions={
        <SmallButton tone="red" onClick={() => setEditing("new")}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Add a coupon
        </SmallButton>
      }
    >
      <LoadGate state={res} reload={reload}>
        {({ coupons }) => (
          <Card flush>
            {coupons.length === 0 ? (
              <p className="p-8 text-center text-muted">No coupons yet. Add one to offer a discount code.</p>
            ) : (
              <div className={tableWrap} tabIndex={0} role="region" aria-label="Table">
                <table className="w-full min-w-[44rem] border-collapse">
                  <thead>
                    <tr>
                      <th className={th}>Code</th>
                      <th className={th}>Offer</th>
                      <th className={th}>Needs a bag of</th>
                      <th className={th}>Used</th>
                      <th className={th}>Ends</th>
                      <th className={th}>State</th>
                      <th className={th}>
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {coupons.map((c) => {
                      const s = state(c);
                      return (
                        <tr key={c.code} className={rowCls}>
                          <td className={`${td} font-bold`}>{c.code}<span className="block text-xs font-normal text-muted">{c.label}</span></td>
                          <td className={td}>{describe(c)}</td>
                          <td className={`${td} tnum`}>{c.minSubtotal ? formatPKR(c.minSubtotal) : "Any amount"}</td>
                          <td className={`${td} tnum`}>{c.usageCount}{c.usageLimit !== undefined ? ` of ${c.usageLimit}` : ""}</td>
                          <td className={`${td} whitespace-nowrap text-muted`}>{c.expiresAt ? formatDate(c.expiresAt) : "No end date"}</td>
                          <td className={td}>
                            <button type="button" onClick={() => void toggle(c)} aria-label={c.active ? `Switch off ${c.code}` : `Switch on ${c.code}`}>
                              <Pill tone={s.tone}>{s.text}</Pill>
                            </button>
                          </td>
                          <td className={`${td} whitespace-nowrap text-right`}>
                            <button type="button" onClick={() => setEditing(c)} aria-label={`Edit ${c.code}`} className="mr-1.5 inline-grid h-9 w-9 place-items-center rounded-md border border-line hover:border-ink">
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button type="button" onClick={() => setRemoving(c)} aria-label={`Delete ${c.code}`} className="inline-grid h-9 w-9 place-items-center rounded-md border border-line text-chilli-deep hover:bg-chilli-deep hover:text-white">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            {editing && (
              <CouponDialog
                key={editing === "new" ? "new" : editing.code}
                coupon={editing}
                onClose={() => setEditing(null)}
                onSaved={(saved) => {
                  mutate((d) => ({ coupons: d.coupons.some((x) => x.code === saved.code) ? d.coupons.map((x) => (x.code === saved.code ? saved : x)) : [saved, ...d.coupons] }));
                  notice.show(editing === "new" ? "Coupon added." : "Changes saved.");
                  setEditing(null);
                }}
              />
            )}
          </Card>
        )}
      </LoadGate>
      <ConfirmDialog open={!!removing} title="Delete this coupon?" text={<p>{removing?.code} will stop working. Orders that already used it are not changed.</p>} confirmLabel="Delete coupon" onConfirm={() => void remove()} onClose={() => setRemoving(null)} busy={busy} />
      {notice.node}
    </AdminPage>
  );
}

const asNumber = (v: string): number => Math.max(0, Math.round(Number(v) || 0));
const optionalNumber = (v: string): number | null => (v.trim() === "" ? null : asNumber(v));

function CouponDialog({ coupon, onClose, onSaved }: { coupon: CouponRow | "new"; onClose: () => void; onSaved: (c: CouponRow) => void }) {
  const editing = coupon === "new" ? null : coupon;
  const [form, setForm] = useState<CouponForm>(() => (editing ? { code: editing.code, label: editing.label, type: editing.type, value: editing.value, minSubtotal: editing.minSubtotal, maxDiscount: editing.maxDiscount ?? null, active: editing.active, usageLimit: editing.usageLimit ?? null, expiresAt: editing.expiresAt ?? null } : blank));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const set = <K extends keyof CouponForm>(k: K, v: CouponForm[K]) => setForm((f) => ({ ...f, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setFields({});
    const { code, ...rest } = form;
    const res = editing ? await adminApi.updateCoupon(editing.code, rest) : await adminApi.createCoupon({ ...form, code });
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      if (res.fields) setFields(res.fields);
      return;
    }
    onSaved(res.data.coupon);
  }

  return (
    <Dialog open onClose={onClose} title={editing ? `Edit ${editing.code}` : "Add a coupon"}>
      <form onSubmit={save} noValidate className="space-y-4">
        {!editing && (
          <FieldRow label="Code" hint="What shoppers type. Letters and numbers, no spaces." error={fields.code}>
            <input className={`${inputCls} uppercase`} value={form.code} maxLength={24} onChange={(e) => set("code", e.target.value)} aria-invalid={!!fields.code} />
          </FieldRow>
        )}
        <FieldRow label="What it is for" hint="Shown to the shopper when the code is applied." error={fields.label}>
          <input className={inputCls} value={form.label} maxLength={120} onChange={(e) => set("label", e.target.value)} aria-invalid={!!fields.label} />
        </FieldRow>
        <div className="grid gap-4 sm:grid-cols-2">
          <FieldRow label="Offer">
            <select className="field" value={form.type} onChange={(e) => set("type", e.target.value as CouponForm["type"])}>
              <option value="percent">Percentage off</option>
              <option value="fixed">Amount off (Rs)</option>
              <option value="free-shipping">Free delivery</option>
            </select>
          </FieldRow>
          {form.type !== "free-shipping" && (
            <FieldRow label={form.type === "percent" ? "Percent" : "Rupees off"} error={fields.value}>
              <input className={inputCls} inputMode="numeric" value={form.value || ""} onChange={(e) => set("value", asNumber(e.target.value))} aria-invalid={!!fields.value} />
            </FieldRow>
          )}
          <FieldRow label="Smallest bag it works on (Rs)" hint="Empty or 0 for any bag." error={fields.minSubtotal}>
            <input className={inputCls} inputMode="numeric" value={form.minSubtotal || ""} onChange={(e) => set("minSubtotal", asNumber(e.target.value))} />
          </FieldRow>
          {form.type === "percent" && (
            <FieldRow label="Most it can take off (Rs)" hint="Optional." error={fields.maxDiscount}>
              <input className={inputCls} inputMode="numeric" value={form.maxDiscount ?? ""} onChange={(e) => set("maxDiscount", optionalNumber(e.target.value))} />
            </FieldRow>
          )}
          <FieldRow label="Times it can be used" hint="Optional. Empty means no limit." error={fields.usageLimit}>
            <input className={inputCls} inputMode="numeric" value={form.usageLimit ?? ""} onChange={(e) => set("usageLimit", optionalNumber(e.target.value))} />
          </FieldRow>
          <FieldRow label="Last day" hint="Optional." error={fields.expiresAt}>
            <input type="date" className={inputCls} value={form.expiresAt ?? ""} onChange={(e) => set("expiresAt", e.target.value || null)} />
          </FieldRow>
        </div>
        <label className="inline-flex items-center gap-2.5 font-semibold">
          <input type="checkbox" className="h-5 w-5 accent-[#c3271b]" checked={form.active} onChange={(e) => set("active", e.target.checked)} />
          Switched on
        </label>
        {error && (
          <p role="alert" className="rounded-md bg-[#f9e3df] px-3 py-2 text-sm font-semibold text-chilli-deep">
            {error}
          </p>
        )}
        <div className="flex gap-3 border-t border-line pt-4">
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? "Saving" : "Save"}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </Dialog>
  );
}
