"use client";
import { useEffect, useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import { api, PageTitle } from "@/components/admin/ui";
import { MediaField } from "@/components/admin/MediaField";
import { PROFILE_TEXT, type ProfileKey } from "@/lib/profile-text";

const PARTS: [ProfileKey, string][] = [["intro", "Who we are"], ["story", "Our story"], ["manufacturing", "How we make it"], ["wholesale", "Wholesale"], ["distributor", "Distributors"]];

export default function CompanyProfile() {
  const [p, setP] = useState<Record<string, string> | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { api<{ settings: { profile: Record<string, string> } }>("/api/admin/settings").then((r) => setP(r.settings.profile ?? {})).catch((e) => setMsg((e as Error).message)); }, []);
  if (!p) return msg ? <p>{msg}</p> : <Loader2 className="animate-spin" />;
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try { await api("/api/admin/settings", "PUT", { profile: p }); setMsg("Saved. Open the PDF to see it."); } catch (err) { setMsg((err as Error).message); }
        setBusy(false);
      }}
    >
      <PageTitle title="Company profile PDF" sub="Made for you from your live flavours, contact details, FSSAI and GST numbers. Change the wording here if you like.">
        <a href="/company-profile.pdf" target="_blank" rel="noopener" className="btn-ghost !py-2.5"><FileDown size={16} /> Open the PDF</a>
        <button className="btn-primary !py-2.5" disabled={busy}>Save</button>
      </PageTitle>
      {msg && <p role="status" className="mb-4 rounded-xl bg-ivory p-3 text-sm">{msg}</p>}
      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="grid gap-5 rounded-2xl bg-card p-6">
          {PARTS.map(([k, label]) => (
            <div key={k}>
              <label htmlFor={k} className="label">{label}</label>
              <textarea id={k} rows={4} maxLength={1500} className="field" placeholder={PROFILE_TEXT[k]} value={p[k] ?? ""} onChange={(e) => setP({ ...p, [k]: e.target.value })} />
            </div>
          ))}
          <p className="text-sm text-navy/60">Leave a box empty to use the wording shown in grey.</p>
        </div>
        <div className="self-start rounded-2xl bg-card p-6">
          <h2 className="font-serif text-xl">Use your own PDF instead</h2>
          <p className="mb-4 mt-1 text-sm text-navy/60">If you upload a file here, customers get that file. Remove it to go back to the automatic one. Up to 4 MB.</p>
          <MediaField value={p.pdfUrl ? [p.pdfUrl] : []} onChange={(v) => setP({ ...p, pdfUrl: v[0] ?? "" })} folder="catalogues" multiple={false} accept="application/pdf" />
        </div>
      </div>
    </form>
  );
}
