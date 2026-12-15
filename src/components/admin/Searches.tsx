"use client";

import { useCallback, useState } from "react";
import { adminApi, useAdminResource } from "@/lib/admin/api";
import { formatDateTime } from "@/lib/admin/format";
import { DownloadButton, AdminPage, Card, ConfirmDialog, LoadGate, Pill, SmallButton, StatTile, rowCls, tableWrap, td, th, useNotice } from "./ui";

const RANGES = [
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
  { days: 0, label: "All time" },
] as const;

/** What shoppers typed into the search box. Words that found nothing show first: they are the products people want and you do not sell yet. */
export function Searches() {
  const [days, setDays] = useState<number>(30);
  const load = useCallback(() => adminApi.searches(days), [days]);
  const { state, reload } = useAdminResource(load);
  const [clearing, setClearing] = useState(false);
  const [busy, setBusy] = useState(false);
  const notice = useNotice();

  async function clear() {
    setBusy(true);
    const res = await adminApi.clearSearches();
    setBusy(false);
    setClearing(false);
    if (!res.ok) return notice.show(res.error, true);
    notice.show("Search history cleared.");
    void reload();
  }

  return (
    <AdminPage
      title="Searches"
      intro="The words shoppers typed in the search box. Short, private words only: nothing that looks like an email, a phone number or a card is kept."
      actions={
        <DownloadButton href={`/api/admin/searches?days=${days}&format=csv`} />
      }
    >
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Time range">
        {RANGES.map((r) => (
          <button key={r.days} type="button" className="chip" data-active={days === r.days} onClick={() => setDays(r.days)}>
            {r.label}
          </button>
        ))}
      </div>
      <LoadGate state={state} reload={reload}>
        {({ report }) => {
          const none = report.rows.filter((r) => r.noResults > 0).sort((a, b) => b.noResults - a.noResults);
          return (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-3">
                <StatTile label="Searches" value={report.totals.searches} />
                <StatTile label="Different words" value={report.totals.terms} />
                <StatTile label="Found nothing" value={report.totals.noResults} tone={report.totals.noResults ? "warn" : undefined} />
              </div>
              {none.length > 0 && (
                <Card title="Searched for, but not found" flush>
                  <ul>
                    {none.slice(0, 15).map((r) => (
                      <li key={r.id} className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 first:border-t-0">
                        <span className="font-semibold">{r.term}</span>
                        <span className="tnum text-sm text-muted">{r.noResults} times</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
              <Card title="Most searched" flush>
                {report.rows.length === 0 ? (
                  <p className="p-8 text-center text-muted">No searches in this time yet.</p>
                ) : (
                  <div className={tableWrap} tabIndex={0} role="region" aria-label="Table">
                    <table className="w-full min-w-[30rem] border-collapse">
                      <thead>
                        <tr>
                          <th className={th}>Word</th>
                          <th className={`${th} text-right`}>Times</th>
                          <th className={th}>Result</th>
                          <th className={th}>Last</th>
                        </tr>
                      </thead>
                      <tbody>
                        {report.rows.slice(0, 100).map((r) => (
                          <tr key={r.id} className={rowCls}>
                            <td className={`${td} font-semibold`}>{r.term}</td>
                            <td className={`${td} tnum text-right`}>{r.count}</td>
                            <td className={td}>{r.lastResults === 0 ? <Pill tone="bad">Nothing found</Pill> : <Pill tone="good">{r.lastResults} found</Pill>}</td>
                            <td className={`${td} whitespace-nowrap text-muted`}>{formatDateTime(r.lastAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
              <SmallButton tone="danger" onClick={() => setClearing(true)} disabled={report.totals.searches === 0}>
                Clear search history
              </SmallButton>
            </div>
          );
        }}
      </LoadGate>
      <ConfirmDialog open={clearing} title="Clear the search history?" text={<p>Every saved search word is deleted. This cannot be undone.</p>} confirmLabel="Clear it" onConfirm={() => void clear()} onClose={() => setClearing(false)} busy={busy} />
      {notice.node}
    </AdminPage>
  );
}
