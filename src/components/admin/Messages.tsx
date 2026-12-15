"use client";

import { useCallback, useState } from "react";
import { adminApi, useAdminResource, type MessageRow } from "@/lib/admin/api";
import { formatDateTime } from "@/lib/admin/format";
import { AdminPage, Card, ConfirmDialog, LoadGate, Pill, SmallButton, useNotice } from "./ui";

const TOPIC: Record<MessageRow["topic"], string> = { order: "An order", product: "A product", wholesale: "Wholesale", other: "Something else" };

/** Messages from the contact and wholesale forms. */
export function Messages() {
  const load = useCallback(() => adminApi.messages(), []);
  const { state, reload, mutate } = useAdminResource(load);
  const [filter, setFilter] = useState<"new" | "done" | "all">("new");
  const [removing, setRemoving] = useState<MessageRow | null>(null);
  const [busy, setBusy] = useState(false);
  const notice = useNotice();

  async function setStatus(m: MessageRow, status: "new" | "done") {
    const res = await adminApi.setMessageStatus(m.id, status);
    if (!res.ok) return notice.show(res.error, true);
    mutate((d) => ({ messages: d.messages.map((x) => (x.id === m.id ? res.data.message : x)) }));
  }
  async function remove() {
    if (!removing) return;
    setBusy(true);
    const res = await adminApi.removeMessage(removing.id);
    setBusy(false);
    if (!res.ok) notice.show(res.error, true);
    else mutate((d) => ({ messages: d.messages.filter((x) => x.id !== removing.id) }));
    setRemoving(null);
  }

  return (
    <AdminPage title="Messages" intro="What customers wrote to you through the contact and wholesale forms. Reply by email, then mark it as answered.">
      <LoadGate state={state} reload={reload}>
        {({ messages }) => {
          const count = (s: "new" | "done" | "all") => (s === "all" ? messages.length : messages.filter((m) => m.status === s).length);
          const rows = messages.filter((m) => filter === "all" || m.status === filter);
          return (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter">
                {(
                  [
                    ["new", "Not answered"],
                    ["done", "Answered"],
                    ["all", "All"],
                  ] as const
                ).map(([id, label]) => (
                  <button key={id} type="button" className="chip" data-active={filter === id} onClick={() => setFilter(id)}>
                    {label} {count(id)}
                  </button>
                ))}
              </div>
              {rows.length === 0 ? (
                <Card>
                  <p className="text-center text-muted">{messages.length === 0 ? "No messages yet." : "Nothing here."}</p>
                </Card>
              ) : (
                <ul className="space-y-3">
                  {rows.map((m) => (
                    <li key={m.id}>
                      <Card>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="font-bold">{m.name}</p>
                            <a href={`mailto:${m.email}`} className="link break-all text-sm">{m.email}</a>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <Pill tone="info">{TOPIC[m.topic]}</Pill>
                            {m.order && <Pill>Order {m.order}</Pill>}
                            <Pill tone={m.status === "new" ? "warn" : "good"}>{m.status === "new" ? "Not answered" : "Answered"}</Pill>
                          </div>
                        </div>
                        <p className="mt-3 whitespace-pre-line text-[0.95rem]">{m.message}</p>
                        {m.extra && <p className="mt-2 rounded-md bg-mist p-3 text-sm">{m.extra}</p>}
                        <p className="mt-2 text-sm text-muted">{formatDateTime(m.createdAt)}</p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <a href={`mailto:${m.email}?subject=${encodeURIComponent("Your message to us")}`} className="inline-flex h-10 items-center rounded-md border border-line px-4 text-sm font-bold hover:border-ink">
                            Reply by email
                          </a>
                          {m.status === "new" ? <SmallButton tone="dark" onClick={() => void setStatus(m, "done")}>Mark as answered</SmallButton> : <SmallButton onClick={() => void setStatus(m, "new")}>Mark as not answered</SmallButton>}
                          <SmallButton tone="danger" onClick={() => setRemoving(m)}>
                            Delete
                          </SmallButton>
                        </div>
                      </Card>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        }}
      </LoadGate>
      <ConfirmDialog open={!!removing} title="Delete this message?" text={<p>The message from {removing?.name} will be removed for good.</p>} confirmLabel="Delete message" onConfirm={() => void remove()} onClose={() => setRemoving(null)} busy={busy} />
      {notice.node}
    </AdminPage>
  );
}
