"use client";
import { useState } from "react";
import { Loader2, Upload, X, Link2, ChevronLeft, ChevronRight } from "lucide-react";
import { api } from "./ui";
import { shrinkImage } from "@/lib/shrink-image";

/** Uploads to Cloudinary when it is set up, otherwise to our own database. Also accepts pasted links. */
export function MediaField({ value, onChange, folder, multiple = true, accept = "image/*" }: { value: string[]; onChange: (v: string[]) => void; folder: string; multiple?: boolean; accept?: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [url, setUrl] = useState("");

  async function upload(files: File[]) {
    setErr("");
    setBusy(true);
    try {
      const sig = await api<{ local?: boolean; cloudName: string; apiKey: string; timestamp: number; folder: string; signature: string }>("/api/admin/upload-signature", "POST", { folder });
      const out: string[] = [];
      for (const f of files) {
        if (sig.local) {
          if (/^video\//.test(f.type)) throw new Error("Videos need a Cloudinary account. Until then, paste a link to the video below.");
          const small = await shrinkImage(f);
          if (small.size > 4 * 1024 * 1024) throw new Error(`${f.name} is larger than 4 MB`);
          const fd = new FormData();
          fd.append("file", small);
          fd.append("folder", folder);
          const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
          const j = await r.json().catch(() => ({}));
          if (!r.ok) throw new Error(j.error || "Upload failed");
          out.push(j.url);
          continue;
        }
        if (f.size > 50 * 1024 * 1024) throw new Error(`${f.name} is larger than 50 MB`);
        const fd = new FormData();
        fd.append("file", f);
        fd.append("api_key", sig.apiKey);
        fd.append("timestamp", String(sig.timestamp));
        fd.append("folder", sig.folder);
        fd.append("signature", sig.signature);
        const r = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/auto/upload`, { method: "POST", body: fd });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error?.message || "Upload failed");
        out.push(j.secure_url);
      }
      onChange(multiple ? [...new Set([...value, ...out])] : out.slice(0, 1));
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  /** Moves an item one place left (-1) or right (+1). The first item is the cover image. */
  function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  }
  function addUrl() {
    const u = url.trim();
    if (!/^https:\/\/\S+$/i.test(u)) return setErr("Paste a full link that starts with https://");
    if (value.includes(u)) return setErr("That link is already added.");
    setErr("");
    onChange(multiple ? [...value, u] : [u]);
    setUrl("");
  }
  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {value.map((src, i) => (
          <div key={src} className="group relative size-24 overflow-hidden rounded-xl border border-navy/10 bg-ivory">
            {/\.(mp4|webm|mov)$/i.test(src) ? <video src={src} className="size-full object-cover" /> : /\.pdf$/i.test(src) ? <span className="grid size-full place-items-center text-xs">PDF</span> : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={src} alt="" className="size-full object-cover" />
            )}
            <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-deep/80 text-ivory" aria-label="Remove"><X size={12} /></button>
            {multiple && value.length > 1 && (
              <div className="absolute inset-x-1 bottom-1 flex justify-between">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="grid size-6 place-items-center rounded-full bg-deep/80 text-ivory disabled:opacity-0" aria-label="Move left"><ChevronLeft size={13} /></button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} className="grid size-6 place-items-center rounded-full bg-deep/80 text-ivory disabled:opacity-0" aria-label="Move right"><ChevronRight size={13} /></button>
              </div>
            )}
            {multiple && i === 0 && value.length > 1 && <span className="absolute left-1 top-1 rounded-full bg-deep/80 px-1.5 py-0.5 text-[10px] font-semibold text-ivory">Cover</span>}
          </div>
        ))}
        <label className="grid size-24 cursor-pointer place-items-center rounded-xl border border-dashed border-navy/25 text-xs text-navy/60 hover:border-navy">
          {busy ? <Loader2 className="animate-spin" /> : <span className="flex flex-col items-center gap-1"><Upload size={18} /> Upload</span>}
          <input type="file" accept={accept} multiple={multiple} className="hidden" onChange={(e) => { const files = Array.from(e.target.files ?? []); e.target.value = ""; if (files.length) upload(files); }} />
        </label>
      </div>
      <div className="mt-2 flex gap-2">
        <div className="relative flex-1"><Link2 size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-navy/40" /><input value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addUrl(); } }} placeholder="…or paste a https:// URL" className="field !py-2 !pl-9 text-sm" /></div>
        <button type="button" className="btn-ghost !py-2" onClick={addUrl}>Add</button>
      </div>
      {err && <p className="mt-2 text-xs text-red-600">{err}</p>}
    </div>
  );
}
