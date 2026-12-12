"use client";
import { useState } from "react";
import { Loader2, Upload, X, Link2 } from "lucide-react";
import { api } from "./ui";

/** Uploads straight to Cloudinary using a server-issued signature, or accepts pasted URLs. */
export function MediaField({ value, onChange, folder, multiple = true, accept = "image/*" }: { value: string[]; onChange: (v: string[]) => void; folder: string; multiple?: boolean; accept?: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [url, setUrl] = useState("");

  async function upload(files: FileList) {
    setErr("");
    setBusy(true);
    try {
      const sig = await api<{ cloudName: string; apiKey: string; timestamp: number; folder: string; signature: string }>("/api/admin/upload-signature", "POST", { folder });
      const out: string[] = [];
      for (const f of Array.from(files)) {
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
      onChange(multiple ? [...value, ...out] : out.slice(0, 1));
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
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
          </div>
        ))}
        <label className="grid size-24 cursor-pointer place-items-center rounded-xl border border-dashed border-navy/25 text-xs text-navy/60 hover:border-navy">
          {busy ? <Loader2 className="animate-spin" /> : <span className="flex flex-col items-center gap-1"><Upload size={18} /> Upload</span>}
          <input type="file" accept={accept} multiple={multiple} className="hidden" onChange={(e) => e.target.files && upload(e.target.files)} />
        </label>
      </div>
      <div className="mt-2 flex gap-2">
        <div className="relative flex-1"><Link2 size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-navy/40" /><input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="…or paste a https:// URL" className="field !py-2 !pl-9 text-sm" /></div>
        <button type="button" className="btn-ghost !py-2" onClick={() => { if (/^https:\/\//.test(url)) { onChange(multiple ? [...value, url] : [url]); setUrl(""); } }}>Add</button>
      </div>
      {err && <p className="mt-2 text-xs text-red-600">{err}</p>}
    </div>
  );
}
