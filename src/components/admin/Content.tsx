"use client";

import { useCallback, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { CONTENT_KEYS, CONTENT_LABEL, DEFAULT_CONTENT, TOKENS, type ContentKey, type ContentMap, type FaqGroup, type Pair } from "@/data/content";
import { adminApi, useAdminResource } from "@/lib/admin/api";
import { formatDate } from "@/lib/admin/format";
import { AdminPage, Card, ConfirmDialog, FieldRow, LoadGate, Pill, SmallButton, inputCls, useNotice } from "./ui";

const TOKEN_HELP: Record<(typeof TOKENS)[number], string> = {
  name: "the shop's name",
  standard: "the standard delivery charge",
  express: "the express delivery charge",
  freeFrom: "the order value where delivery is free",
  standardEta: "how long standard delivery takes",
  expressEta: "how long express delivery takes",
  returnDays: "the number of return days",
  email: "the shop's email",
  phone: "the shop's phone number",
};

/** The list of pages whose wording can be changed, and the editor for the one that is open. */
export function Content() {
  const load = useCallback(() => adminApi.savedContent(), []);
  const { state, reload, mutate } = useAdminResource(load);
  const [open, setOpen] = useState<ContentKey | null>(null);
  const notice = useNotice();

  return (
    <AdminPage title="Pages and text" intro="Change the wording of the shop's pages. If you reset a page, the original text comes back.">
      <LoadGate state={state} reload={reload}>
        {({ saved }) =>
          open ? (
            <Editor
              key={open}
              name={open}
              saved={saved[open]?.value}
              onBack={() => setOpen(null)}
              onSaved={(value) => {
                mutate((d) => ({ saved: { ...d.saved, [open]: { value, updatedAt: new Date().toISOString() } } }));
                notice.show("Saved. The shop shows it within a minute.");
              }}
              onReset={() => {
                mutate((d) => {
                  const next = { ...d.saved };
                  delete next[open];
                  return { saved: next };
                });
                notice.show("The original text is back.");
              }}
              onError={(m) => notice.show(m, true)}
            />
          ) : (
            <Card flush>
              <ul>
                {CONTENT_KEYS.map((key) => (
                  <li key={key} className="flex flex-wrap items-center gap-4 border-t border-line px-5 py-4 first:border-t-0">
                    <div className="min-w-0 flex-1 basis-56">
                      <p className="font-bold">{CONTENT_LABEL[key].name}</p>
                      <p className="text-sm text-muted">{CONTENT_LABEL[key].where}</p>
                    </div>
                    {saved[key] ? <Pill tone="info">Changed {formatDate(saved[key]!.updatedAt)}</Pill> : <Pill>Original text</Pill>}
                    <SmallButton onClick={() => setOpen(key)} aria-label={`Edit ${CONTENT_LABEL[key].name}`}>Edit</SmallButton>
                  </li>
                ))}
              </ul>
            </Card>
          )
        }
      </LoadGate>
      {notice.node}
    </AdminPage>
  );
}

function Editor({ name, saved, onBack, onSaved, onReset, onError }: { name: ContentKey; saved: unknown; onBack: () => void; onSaved: (v: unknown) => void; onReset: () => void; onError: (m: string) => void }) {
  const original = DEFAULT_CONTENT[name];
  const [value, setValue] = useState<ContentMap[ContentKey]>(() => structuredClone((saved as ContentMap[ContentKey] | undefined) ?? original));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [resetting, setResetting] = useState(false);
  const dirty = useMemo(() => JSON.stringify(value) !== JSON.stringify(saved ?? original), [value, saved, original]);

  async function save() {
    setBusy(true);
    setError("");
    const res = await adminApi.saveContent(name, value);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    onSaved(value);
  }
  async function reset() {
    setBusy(true);
    const res = await adminApi.resetContent(name);
    setBusy(false);
    setResetting(false);
    if (!res.ok) return onError(res.error);
    setValue(structuredClone(original));
    onReset();
  }

  return (
    <div className="space-y-5">
      <button type="button" onClick={onBack} className="link text-sm font-bold">
        Back to all pages
      </button>
      <Card title={CONTENT_LABEL[name].name}>
        <div className="space-y-5">
          <Fields name={name} value={value} onChange={setValue} />
          <p className="rounded-md bg-mist p-3 text-sm text-muted">
            Words in double braces are filled in from your settings: {TOKENS.map((t) => `{{${t}}} (${TOKEN_HELP[t]})`).join(", ")}.
          </p>
          {error && (
            <p role="alert" className="rounded-md bg-[#f9e3df] px-3 py-2 text-sm font-semibold text-chilli-deep">
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-3 border-t border-line pt-5">
            <button type="button" className="btn btn-primary" disabled={busy || !dirty} onClick={() => void save()}>
              {busy ? "Saving" : "Save changes"}
            </button>
            <SmallButton tone="danger" disabled={busy || !saved} onClick={() => setResetting(true)}>
              Bring back the original text
            </SmallButton>
          </div>
        </div>
      </Card>
      <ConfirmDialog open={resetting} title="Bring back the original text?" text={<p>Your changes to this page are removed and the built-in text shows again.</p>} confirmLabel="Bring it back" onConfirm={() => void reset()} onClose={() => setResetting(false)} busy={busy} />
    </div>
  );
}

function PairList({ label, items, onChange, titleMax = 160, textMax = 1200 }: { label: string; items: Pair[]; onChange: (p: Pair[]) => void; titleMax?: number; textMax?: number }) {
  return (
    <fieldset className="space-y-3">
      <legend className="mb-1 text-sm font-bold">{label}</legend>
      {items.map((p, i) => (
        <div key={i} className="grid gap-2 rounded-md border border-line bg-white p-3 sm:grid-cols-[1fr_2fr]">
          <input className={inputCls} value={p.title} maxLength={titleMax} aria-label={`${label}, heading ${i + 1}`} onChange={(e) => onChange(items.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
          <textarea className={inputCls} rows={2} value={p.text} maxLength={textMax} aria-label={`${label}, text ${i + 1}`} onChange={(e) => onChange(items.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} />
        </div>
      ))}
    </fieldset>
  );
}

function Fields({ name, value, onChange }: { name: ContentKey; value: ContentMap[ContentKey]; onChange: (v: ContentMap[ContentKey]) => void }) {
  if (name === "home") {
    const v = value as ContentMap["home"];
    return (
      <>
        <FieldRow label="Big headline">
          <input className={inputCls} value={v.heroTitle} maxLength={120} onChange={(e) => onChange({ ...v, heroTitle: e.target.value })} />
        </FieldRow>
        <FieldRow label="Line under the headline">
          <textarea className={inputCls} rows={3} value={v.heroText} maxLength={600} onChange={(e) => onChange({ ...v, heroText: e.target.value })} />
        </FieldRow>
        <PairList label="The four points under it" items={v.trust} onChange={(trust) => onChange({ ...v, trust })} />
      </>
    );
  }
  if (name === "about") {
    const v = value as ContentMap["about"];
    return (
      <>
        <FieldRow label="Page headline">
          <input className={inputCls} value={v.title} maxLength={160} onChange={(e) => onChange({ ...v, title: e.target.value })} />
        </FieldRow>
        <FieldRow label="Introduction">
          <textarea className={inputCls} rows={4} value={v.intro} maxLength={800} onChange={(e) => onChange({ ...v, intro: e.target.value })} />
        </FieldRow>
        <PairList label="How it works (3 steps)" items={v.steps} onChange={(steps) => onChange({ ...v, steps })} />
        <PairList label="What we stand for (4 points)" items={v.principles} onChange={(principles) => onChange({ ...v, principles })} />
      </>
    );
  }
  if (name === "faq") {
    const v = value as ContentMap["faq"];
    const setGroup = (gi: number, g: FaqGroup) => onChange({ groups: v.groups.map((x, i) => (i === gi ? g : x)) });
    return (
      <div className="space-y-6">
        {v.groups.map((g, gi) => (
          <fieldset key={gi} className="space-y-3 rounded-md border border-line bg-white p-4">
            <div className="flex items-end gap-3">
              <FieldRow label="Group heading" className="flex-1">
                <input className={inputCls} value={g.title} maxLength={120} onChange={(e) => setGroup(gi, { ...g, title: e.target.value })} />
              </FieldRow>
              <button type="button" aria-label="Remove this group" disabled={v.groups.length <= 1} onClick={() => onChange({ groups: v.groups.filter((_, i) => i !== gi) })} className="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-line text-chilli-deep hover:bg-chilli-deep hover:text-white disabled:opacity-30">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            {g.items.map((it, ii) => (
              <div key={ii} className="grid gap-2 sm:grid-cols-[1fr_1.4fr_auto]">
                <input className={inputCls} value={it.q} maxLength={240} placeholder="Question" aria-label={`Question ${ii + 1} in ${g.title}`} onChange={(e) => setGroup(gi, { ...g, items: g.items.map((x, j) => (j === ii ? { ...x, q: e.target.value } : x)) })} />
                <textarea className={inputCls} rows={2} value={it.a} maxLength={1500} placeholder="Answer" aria-label={`Answer ${ii + 1} in ${g.title}`} onChange={(e) => setGroup(gi, { ...g, items: g.items.map((x, j) => (j === ii ? { ...x, a: e.target.value } : x)) })} />
                <button type="button" aria-label="Remove this question" onClick={() => setGroup(gi, { ...g, items: g.items.filter((_, j) => j !== ii) })} className="grid h-11 w-11 place-items-center self-start rounded-md border border-line text-chilli-deep hover:bg-chilli-deep hover:text-white">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            <SmallButton disabled={g.items.length >= 40} onClick={() => setGroup(gi, { ...g, items: [...g.items, { q: "", a: "" }] })}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Add a question
            </SmallButton>
          </fieldset>
        ))}
        <SmallButton disabled={v.groups.length >= 12} onClick={() => onChange({ groups: [...v.groups, { title: "", items: [{ q: "", a: "" }] }] })}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Add a group
        </SmallButton>
      </div>
    );
  }
  if (name === "footer") {
    const v = value as ContentMap["footer"];
    return (
      <>
        <FieldRow label="Line about the shop" hint="Shown under the logo. Leave empty to show the shop's description from Settings.">
          <textarea className={inputCls} rows={3} value={v.about} maxLength={400} onChange={(e) => onChange({ ...v, about: e.target.value })} />
        </FieldRow>
        <FieldRow label="Small note at the very bottom">
          <input className={inputCls} value={v.note} maxLength={200} onChange={(e) => onChange({ ...v, note: e.target.value })} />
        </FieldRow>
      </>
    );
  }
  const v = value as ContentMap["shipping"];
  return (
    <>
      <FieldRow label="First line under the page title">
        <textarea className={inputCls} rows={2} value={v.intro} maxLength={400} onChange={(e) => onChange({ ...v, intro: e.target.value })} />
      </FieldRow>
      <FieldRow label="The page" hint="Start a line with ## for a heading and with - for a list point. Leave an empty line between paragraphs. **bold** and [link text](/contact) work too.">
        <textarea className={`${inputCls} font-mono text-[0.88rem]`} rows={16} value={v.body} maxLength={20000} onChange={(e) => onChange({ ...v, body: e.target.value })} />
      </FieldRow>
    </>
  );
}
