"use client";

import { useCallback, useState } from "react";
import { Trash2 } from "lucide-react";
import { adminApi, useAdminResource } from "@/lib/admin/api";
import { formatDate } from "@/lib/admin/format";
import { DownloadButton, AdminPage, Card, LoadGate, Pager, rowCls, tableWrap, td, th, useNotice } from "./ui";

const PAGE = 30;

export function Newsletter() {
  const load = useCallback(() => adminApi.subscribers(), []);
  const { state, reload, mutate } = useAdminResource(load);
  const [page, setPage] = useState(1);
  const notice = useNotice();

  async function remove(id: string) {
    const res = await adminApi.removeSubscriber(id);
    if (!res.ok) return notice.show(res.error, true);
    mutate((d) => ({ subscribers: d.subscribers.filter((s) => s.id !== id) }));
    notice.show("Removed from the list.");
  }

  return (
    <AdminPage
      title="Newsletter"
      intro="People who signed up for news from the footer of the shop."
      actions={
        <DownloadButton href="/api/admin/subscribers?format=csv" />
      }
    >
      <LoadGate state={state} reload={reload}>
        {({ subscribers }) => {
          const pages = Math.max(1, Math.ceil(subscribers.length / PAGE));
          const cur = Math.min(page, pages);
          const shown = subscribers.slice((cur - 1) * PAGE, cur * PAGE);
          return (
            <Card flush>
              {subscribers.length === 0 ? (
                <p className="p-8 text-center text-muted">No one has signed up yet.</p>
              ) : (
                <div className={tableWrap} tabIndex={0} role="region" aria-label="Table">
                  <table className="w-full min-w-[28rem] border-collapse">
                    <thead>
                      <tr>
                        <th className={th}>Email</th>
                        <th className={th}>Signed up</th>
                        <th className={th}>
                          <span className="sr-only">Remove</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {shown.map((s) => (
                        <tr key={s.id} className={rowCls}>
                          <td className={`${td} break-all font-semibold`}>{s.email}</td>
                          <td className={`${td} whitespace-nowrap text-muted`}>{formatDate(s.subscribedAt)}</td>
                          <td className={`${td} text-right`}>
                            <button type="button" onClick={() => void remove(s.id)} aria-label={`Remove ${s.email}`} className="inline-grid h-9 w-9 place-items-center rounded-md border border-line text-chilli-deep hover:bg-chilli-deep hover:text-white">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <Pager page={cur} pages={pages} onPage={setPage} />
            </Card>
          );
        }}
      </LoadGate>
      {notice.node}
    </AdminPage>
  );
}
