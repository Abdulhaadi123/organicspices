"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, ImagePlus, Trash2 } from "lucide-react";
import { shrinkPicture, uploadPhoto } from "@/lib/admin/api";
import { SmallButton, inputCls } from "./ui";

export interface Pic {
  src: string;
  alt: string;
}

/** The pictures of one product: upload new ones, pick one already on the shop, describe each and put them in order. */
export function PictureField({ value, onChange, known, errors }: { value: Pic[]; onChange: (next: Pic[]) => void; known: string[]; errors?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [pick, setPick] = useState("");

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setProblem("");
    const added: Pic[] = [];
    for (const file of Array.from(files).slice(0, 8)) {
      try {
        const res = await uploadPhoto(await shrinkPicture(file), file.name.replace(/\.[a-z0-9]+$/i, "") + ".webp");
        if (!res.ok) {
          setProblem(res.error);
          break;
        }
        added.push({ src: res.data.url, alt: "" });
      } catch (e) {
        setProblem(e instanceof Error ? e.message : "That picture could not be uploaded.");
        break;
      }
    }
    setBusy(false);
    if (input.current) input.current.value = "";
    if (added.length) onChange([...value, ...added]);
  }

  const move = (i: number, by: number) => {
    const next = [...value];
    const [item] = next.splice(i, 1);
    next.splice(i + by, 0, item);
    onChange(next);
  };

  return (
    <div>
      <p className="mb-1 text-sm font-bold">Pictures</p>
      <p className="mb-3 text-xs text-muted">The first picture is the one shown on shelves and in the bag. Describe each in a few words, for people using a screen reader.</p>
      <ul className="space-y-3">
        {value.map((p, i) => (
          <li key={`${p.src}-${i}`} className="flex gap-3 rounded-md border border-line bg-white p-2.5">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded bg-tile">
              <Image src={p.src} alt="" fill sizes="80px" className="object-cover" unoptimized={p.src.startsWith("http")} />
            </div>
            <div className="min-w-0 flex-1">
              <input className={`${inputCls} !min-h-[2.4rem]`} value={p.alt} placeholder="What the picture shows" aria-label={`Description of picture ${i + 1}`} onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)))} />
              <p className="mt-1 truncate text-xs text-muted">{p.src}</p>
            </div>
            <div className="flex shrink-0 flex-col gap-1">
              <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up" className="grid h-8 w-8 place-items-center rounded border border-line hover:border-ink disabled:opacity-30">
                <ArrowUp className="h-4 w-4" />
              </button>
              <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label="Move down" className="grid h-8 w-8 place-items-center rounded border border-line hover:border-ink disabled:opacity-30">
                <ArrowDown className="h-4 w-4" />
              </button>
            </div>
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Remove picture" className="grid h-8 w-8 shrink-0 place-items-center rounded border border-line text-chilli-deep hover:bg-chilli-deep hover:text-white">
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" id="photo-upload" onChange={(e) => void onFiles(e.target.files)} />
        <SmallButton onClick={() => input.current?.click()} disabled={busy || value.length >= 8}>
          <ImagePlus className="h-4 w-4" aria-hidden="true" /> {busy ? "Uploading" : "Upload pictures"}
        </SmallButton>
        {known.length > 0 && (
          <select
            className="field !min-h-[2.5rem] max-w-[16rem]"
            aria-label="Use a picture already on the shop"
            value={pick}
            onChange={(e) => {
              const src = e.target.value;
              setPick("");
              if (src && !value.some((v) => v.src === src) && value.length < 8) onChange([...value, { src, alt: "" }]);
            }}
          >
            <option value="">Use a picture already on the shop</option>
            {known.map((s) => (
              <option key={s} value={s}>
                {s.replace(/^\//, "")}
              </option>
            ))}
          </select>
        )}
      </div>
      {(problem || errors) && (
        <p role="alert" className="mt-2 text-sm font-semibold text-chilli-deep">
          {problem || errors}
        </p>
      )}
    </div>
  );
}
