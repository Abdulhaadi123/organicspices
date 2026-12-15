"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus } from "lucide-react";
import { shrinkPicture, uploadPhoto } from "@/lib/admin/api";
import { SmallButton } from "./ui";

/** One picture for a shelf or a collection: upload one, or choose one already on the shop. */
export function SingleImage({ value, onChange, known, error }: { value: string; onChange: (src: string) => void; known: string[]; error?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  async function onFile(file?: File) {
    if (!file) return;
    setBusy(true);
    setProblem("");
    try {
      const res = await uploadPhoto(await shrinkPicture(file), file.name.replace(/\.[a-z0-9]+$/i, "") + ".webp");
      if (res.ok) onChange(res.data.url);
      else setProblem(res.error);
    } catch (e) {
      setProblem(e instanceof Error ? e.message : "That picture could not be uploaded.");
    }
    setBusy(false);
    if (input.current) input.current.value = "";
  }

  return (
    <div>
      <p className="mb-1 text-sm font-bold">Picture</p>
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded bg-tile">{value && <Image src={value} alt="" fill sizes="80px" className="object-cover" unoptimized={value.startsWith("http")} />}</div>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" id="single-upload" onChange={(e) => void onFile(e.target.files?.[0])} />
        <SmallButton onClick={() => input.current?.click()} disabled={busy}>
          <ImagePlus className="h-4 w-4" aria-hidden="true" /> {busy ? "Uploading" : "Upload"}
        </SmallButton>
        <select className="field !min-h-[2.5rem] max-w-[15rem]" aria-label="Use a picture already on the shop" value="" onChange={(e) => e.target.value && onChange(e.target.value)}>
          <option value="">Or choose one on the shop</option>
          {known.map((s) => (
            <option key={s} value={s}>
              {s.replace(/^\//, "")}
            </option>
          ))}
        </select>
      </div>
      {(problem || error) && (
        <p role="alert" className="mt-2 text-sm font-semibold text-chilli-deep">
          {problem || error}
        </p>
      )}
    </div>
  );
}
