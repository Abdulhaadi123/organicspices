"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { adminApi, useAdminResource, type ReviewRow } from "@/lib/admin/api";
import { formatDate } from "@/lib/admin/format";
import { AdminPage, Card, ConfirmDialog, LoadGate, Pill, SmallButton, useNotice } from "./ui";

type Filter = ReviewRow["status"] | "all";
const LABEL: Record<ReviewRow["status"], string> = { pending: "Waiting", approved: "Showing", hidden: "Hidden" };

export function Reviews() {
  const load = useCallback(() => adminApi.reviews(), []);
  const { state, reload, mutate } = useAdminResource(load);
  const [filter, setFilter] = useState<Filter>("pending");
  const [removing, setRemoving] = useState<ReviewRow | null>(null);
  const [busy, setBusy] = useState(false);
  const notice = useNotice();

  async function setStatus(r: ReviewRow, status: ReviewRow["status"]) {
    const res = await adminApi.setReviewStatus(r.id, status);
    if (!res.ok) return notice.show(res.error, true);
    mutate((d) => ({ reviews: d.reviews.map((x) => (x.id === r.id ? res.data.review : x)) }));
    notice.show(status === "approved" ? "Review is now showing on the product." : status === "hidden" ? "Review hidden." : "Review moved back to waiting.");
  }
  async function remove() {
    if (!removing) return;
    setBusy(true);
    const res = await adminApi.removeReview(removing.id);
    setBusy(false);
    if (!res.ok) notice.show(res.error, true);
    else {
      mutate((d) => ({ reviews: d.reviews.filter((x) => x.id !== removing.id) }));
      notice.show("Review deleted.");
    }
    setRemoving(null);
  }

  return (
    <AdminPage title="Reviews" intro="Customers write these on the product page. Nothing shows on the shop until you approve it.">
      <LoadGate state={state} reload={reload}>
        {({ reviews }) => {
          const count = (s: Filter) => (s === "all" ? reviews.length : reviews.filter((r) => r.status === s).length);
          const rows = reviews.filter((r) => filter === "all" || r.status === filter);
          return (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter">
                {(["pending", "approved", "hidden", "all"] as const).map((f) => (
                  <button key={f} type="button" className="chip" data-active={filter === f} onClick={() => setFilter(f)}>
                    {f === "all" ? "All" : LABEL[f]} {count(f)}
                  </button>
                ))}
              </div>
              {rows.length === 0 ? (
                <Card>
                  <p className="text-center text-muted">{reviews.length === 0 ? "No reviews yet." : "Nothing here."}</p>
                </Card>
              ) : (
                <ul className="space-y-3">
                  {rows.map((r) => (
                    <li key={r.id}>
                      <Card>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="flex items-center gap-1" role="img" aria-label={`${r.rating} out of 5 stars`}>
                              {[1, 2, 3, 4, 5].map((n) => (
                                <Star key={n} className={n <= r.rating ? "h-4 w-4 fill-haldi text-haldi" : "h-4 w-4 text-ink/25"} />
                              ))}
                            </p>
                            <p className="mt-1.5 font-bold">{r.title}</p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {r.verified && <Pill tone="good">Bought it</Pill>}
                            <Pill tone={r.status === "approved" ? "good" : r.status === "pending" ? "warn" : "neutral"}>{LABEL[r.status]}</Pill>
                          </div>
                        </div>
                        <p className="mt-2 whitespace-pre-line text-[0.95rem]">{r.body}</p>
                        <p className="mt-2 text-sm text-muted">
                          {r.author}{r.city ? `, ${r.city}` : ""} · {formatDate(r.createdAt)} · on <Link href={`/product/${r.slug}`} className="link">{r.slug}</Link>
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {r.status !== "approved" && (
                            <SmallButton tone="dark" onClick={() => void setStatus(r, "approved")}>
                              Show on the shop
                            </SmallButton>
                          )}
                          {r.status === "approved" && <SmallButton onClick={() => void setStatus(r, "hidden")}>Hide</SmallButton>}
                          {r.status === "hidden" && <SmallButton onClick={() => void setStatus(r, "pending")}>Back to waiting</SmallButton>}
                          <SmallButton tone="danger" onClick={() => setRemoving(r)}>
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
      <ConfirmDialog open={!!removing} title="Delete this review?" text={<p>The review from {removing?.author} will be removed for good. To keep it but stop showing it, use Hide.</p>} confirmLabel="Delete review" onConfirm={() => void remove()} onClose={() => setRemoving(null)} busy={busy} />
      {notice.node}
    </AdminPage>
  );
}
