"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { adminApi, type PictureStatus } from "@/lib/admin/api";
import { Card, SmallButton } from "./ui";

/**
 * Moves the pictures that ship with the site onto the shop's Cloudinary account and saves the new addresses in the
 * database. It works in small batches, shows how far it has got, and is safe to stop and start again.
 */
export function PicturesCard({ autoStart = false, hideWhenDone = false, onFinished }: { autoStart?: boolean; hideWhenDone?: boolean; onFinished?: () => void }) {
  const [status, setStatus] = useState<PictureStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [failed, setFailed] = useState<{ path: string; reason: string }[]>([]);
  const started = useRef(false);
  const finished = useRef(false);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onFinished?.();
  }, [onFinished]);

  const run = useCallback(async () => {
    setBusy(true);
    setError("");
    setFailed([]);
    const problems: { path: string; reason: string }[] = [];
    let left = Infinity;
    for (;;) {
      const res = await adminApi.movePictures({ limit: 24 });
      if (!res.ok) {
        setError(res.error);
        break;
      }
      const r = res.data.result;
      problems.push(...r.failed);
      left = r.remaining;
      setStatus((s) => (s ? { ...s, pending: r.remaining, total: r.total, onCloudinary: r.total - r.remaining } : s));
      if (r.remaining === 0 || r.moved === 0) break;
    }
    setFailed(left === 0 ? [] : problems); // a picture that failed once and moved on a later round is not a problem
    setBusy(false);
    if (left === 0) finish();
  }, [finish]);

  useEffect(() => {
    let alive = true;
    void adminApi.pictureStatus().then((res) => {
      if (!alive) return;
      if (!res.ok) return setError(res.error);
      setStatus(res.data.pictures);
      const s = res.data.pictures;
      if (s.pending === 0 || !s.configured) finish();
      else if (autoStart && s.trusted && !started.current) {
        started.current = true;
        void run();
      }
    });
    return () => {
      alive = false;
    };
  }, [autoStart, run, finish]);

  if (!status) return error ? <p role="alert" className="text-sm font-semibold text-chilli-deep">{error}</p> : null;
  if (status.pending === 0 && !busy) {
    return status.total > 0 && !hideWhenDone ? (
      <Card title="Pictures">
        <p className="text-[0.95rem]">All {status.total} pictures are on Cloudinary and saved in the database.</p>
      </Card>
    ) : null;
  }
  if (!status.configured) {
    return (
      <Card title="Pictures">
        <p className="max-w-[64ch] text-[0.95rem]">
          {status.pending} pictures still come from the site&rsquo;s own files. To keep them on Cloudinary, add CLOUDINARY_URL in Vercel, deploy once more, and come back here.
        </p>
      </Card>
    );
  }
  if (!status.trusted) {
    return (
      <Card title="Pictures">
        <p className="max-w-[64ch] text-[0.95rem]">
          Cloudinary is set up, but the site was built before it was added. Deploy the site once more, then move the {status.pending} pictures here.
        </p>
      </Card>
    );
  }

  const done = status.total - status.pending;
  return (
    <Card title="Move the pictures to Cloudinary">
      <p className="max-w-[64ch] text-[0.95rem]">
        {busy
          ? "Moving the pictures. Keep this page open; it takes about a minute."
          : `${status.pending} of ${status.total} pictures still come from the site's own files. Moving them puts every picture on Cloudinary and saves its address in the database. It is safe to run again.`}
      </p>
      <div className="mt-4 h-2 w-full max-w-[28rem] overflow-hidden rounded-sm bg-ink/10" role="progressbar" aria-valuemin={0} aria-valuemax={status.total} aria-valuenow={done} aria-label="Pictures moved">
        <div className="h-full bg-chilli transition-[width] duration-300" style={{ width: `${status.total ? Math.round((done / status.total) * 100) : 0}%` }} />
      </div>
      <p className="mt-1.5 text-xs text-muted">{done} of {status.total} moved</p>
      {error && <p role="alert" className="mt-3 text-sm font-semibold text-chilli-deep">{error}</p>}
      {failed.length > 0 && (
        <p role="alert" className="mt-3 text-sm font-semibold text-chilli-deep">
          {failed.length} pictures could not be moved (for example {failed[0].path}: {failed[0].reason}). Press the button to try again.
        </p>
      )}
      <SmallButton tone="red" onClick={() => void run()} disabled={busy} className="mt-4">
        {busy ? "Moving pictures…" : done > 0 ? "Move the rest" : "Move pictures to Cloudinary"}
      </SmallButton>
    </Card>
  );
}
