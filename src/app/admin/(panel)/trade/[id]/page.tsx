"use client";
import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { Copy, Loader2, Phone } from "lucide-react";
import { api, PageTitle, Pill, th, td, toast } from "@/components/admin/ui";
import { inr } from "@/lib/site";
import { STATUS_LABEL } from "@/lib/trade-shared";

type Acc = { _id: string; applicationId: string; kind: "retailer" | "distributor"; status: string; fullName: string; businessName: string; mobile: string; email: string; city: string; area: string; pincode: string; businessType: string; expectedMonthly: string; gst?: string; address: string; message?: string; allowPayOnDelivery: boolean; adminNotes?: string; infoRequest?: string; createdLogin?: boolean; replies: { text: string; at: string }[]; history: { status: string; at: string; by?: string; note?: string }[]; createdAt: string };
type Pack = { product: string; sku: string; name: string; range?: string; size: string; retail: number; stock: number; price: number | null };
type Data = { account: Acc; packs: Pack[]; orders: { _id: string; orderNo: string; total: number; status: string; paymentStatus: string; createdAt: string }[] };
const card = "rounded-2xl bg-card p-5 md:p-6";
const when = (d: string) => new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });

export default function TradeAccountPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [d, setD] = useState<Data | null>(null);
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState("");
  const [mailed, setMailed] = useState<boolean | undefined>();
  const load = useCallback(() => api<Data>(`/api/admin/trade/${id}`).then(setD).catch((e) => setErr(e.message)), [id]);
  useEffect(() => { load(); }, [load]);
  if (!d) return err ? <p className="text-red-600">{err}</p> : <Loader2 className="animate-spin" />;
  const a = d.account;

  async function act(action: string, ok: string) {
    if (action === "request_info" && !note.trim()) return toast("Write what you need from them first", "error");
    if (action === "reject" && !confirm(`Reject ${a.businessName}?`)) return;
    if (action === "suspend" && !confirm(`Put ${a.businessName} on hold? They won't be able to see prices or order.`)) return;
    setBusy(true);
    try {
      const r = await api<{ link?: string; emailSent?: boolean }>(`/api/admin/trade/${id}`, "POST", { action, note: note.trim() || undefined });
      setLink(r.link ?? "");
      setMailed(r.emailSent);
      setNote("");
      toast(ok);
      if (r.emailSent === false && !r.link) toast("The email didn't go out. Please call or message them.", "error");
      await load();
    } catch (e) { toast((e as Error).message, "error"); } finally { setBusy(false); }
  }
  const open = ["pending", "info_requested"].includes(a.status);
  const wa = (text: string) => `https://wa.me/91${a.mobile}?text=${encodeURIComponent(text)}`;

  return (
    <div>
      <PageTitle title={a.businessName} sub={`${a.kind === "distributor" ? "Distributor" : "Retailer"} application ${a.applicationId}, sent ${when(a.createdAt)}`}><Pill v={a.status} /></PageTitle>

      {link && (
        <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-[14px]">
          <p className="font-bold text-emerald-900">Login link for {a.fullName}</p>
          <p className="mt-1 text-emerald-900/80">{mailed ? "We've emailed this link." : mailed === false ? "The email didn't go out, so please send this link yourself." : "Send this link to them."} It lets them choose a password, works once and ends in 7 days. Send it only to this applicant.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <input readOnly value={link} className="field !w-auto min-w-0 flex-1 !py-2 font-mono text-xs" onFocus={(e) => e.target.select()} aria-label="Login link" />
            <button onClick={() => navigator.clipboard.writeText(link).then(() => toast("Link copied"))} className="btn-ghost !py-2"><Copy size={14} /> Copy</button>
            <a className="btn-ghost !py-2" target="_blank" rel="noreferrer" href={wa(`Hi ${a.fullName}, your THE CREAMY CO trade account is approved. Choose your password here: ${link}`)}>Send on WhatsApp</a>
          </div>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <section className={card}>
            <h2 className="text-[17px]">Application</h2>
            <dl className="mt-4 grid gap-x-6 gap-y-3 text-[14px] sm:grid-cols-2">
              {[["Contact", a.fullName], ["Mobile", a.mobile], ["Email", a.email], ["Business type", a.businessType], ["Expected monthly order", a.expectedMonthly], ["GST number", a.gst || "Not given"], ["Area", `${a.area}, ${a.city} ${a.pincode}`], ["Address", a.address]].map(([k, v]) => <div key={k}><dt className="text-[12px] text-navy/50">{k}</dt><dd className="break-words font-semibold">{v}</dd></div>)}
            </dl>
            {a.message && <p className="mt-4 whitespace-pre-line rounded-xl bg-ivory p-4 text-[14px]">{a.message}</p>}
            {a.replies.map((r, i) => <div key={i} className="mt-3 rounded-xl border border-sky-100 bg-sky-50 p-4 text-[14px]"><p className="text-[12px] text-sky-900/60">Reply, {when(r.at)}</p><p className="whitespace-pre-line">{r.text}</p></div>)}
            <div className="mt-4 flex flex-wrap gap-2"><a href={`tel:+91${a.mobile}`} className="btn-ghost !py-2"><Phone size={14} /> Call</a><a href={wa(`Hi ${a.fullName}, this is THE CREAMY CO about your application ${a.applicationId}.`)} target="_blank" rel="noreferrer" className="btn-ghost !py-2">WhatsApp</a></div>
          </section>
          <Prices key={d.packs.map((p) => p.price).join()} id={id} packs={d.packs} approved={a.status === "approved"} onSaved={load} />
          <section className={card}>
            <h2 className="text-[17px]">Orders</h2>
            {!d.orders.length ? <p className="mt-3 text-sm text-navy/55">No wholesale orders yet.</p> : (
              <ul className="mt-3 divide-y divide-[#f1eae0]">{d.orders.map((o) => <li key={o._id} className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-sm"><Link href={`/admin/orders/${o._id}`} className="font-bold hover:underline">{o.orderNo}</Link><span className="text-xs text-navy/50">{when(o.createdAt)}</span><Pill v={o.status} /><span className="font-bold tabular-nums">{inr(o.total)}</span></li>)}</ul>
            )}
          </section>
        </div>
        <div className="space-y-5">
          <section className={card}>
            <h2 className="text-[17px]">{STATUS_LABEL[a.status]}</h2>
            {a.status === "info_requested" && <p className="mt-2 rounded-xl bg-sky-50 p-3 text-[13.5px]">You asked: {a.infoRequest}</p>}
            {(open || a.status === "rejected") && (
              <>
                <label className="label mt-4" htmlFor="tn">Message to the applicant</label>
                <textarea id="tn" rows={3} className="field" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Needed when you ask for information" />
                <div className="mt-3 grid gap-2">
                  <button disabled={busy} onClick={() => act("approve", "Approved")} className="btn-primary !py-3">Approve and open login</button>
                  {open && <button disabled={busy} onClick={() => act("request_info", "Request sent")} className="btn-ghost !py-3">Ask for more information</button>}
                  {open && <button disabled={busy} onClick={() => act("reject", "Rejected")} className="btn border border-red-200 !py-3 text-red-700 hover:bg-red-50">Reject</button>}
                </div>
              </>
            )}
            {a.status === "approved" && (
              <div className="mt-4 grid gap-2">
                {a.createdLogin ? <button disabled={busy} onClick={() => act("login_link", "New login link ready")} className="btn-ghost !py-3">Make a new login link</button> : <p className="text-[13.5px] text-navy/60">They already had a shop account with this email, so they sign in with their own password.</p>}
                <button disabled={busy} onClick={() => act("suspend", "Account is on hold")} className="btn border border-red-200 !py-3 text-red-700 hover:bg-red-50">Put account on hold</button>
              </div>
            )}
            {a.status === "suspended" && <button disabled={busy} onClick={() => act("reactivate", "Account is open again")} className="btn-primary mt-4 w-full !py-3">Open the account again</button>}
          </section>
          <Options key={a.status + a.kind} a={a} id={id} onSaved={load} />
          <section className={card}>
            <h2 className="text-[17px]">History</h2>
            <ol className="mt-3 space-y-3 text-[13.5px]">{[...a.history].reverse().map((h, i) => <li key={i}><b>{STATUS_LABEL[h.status] ?? h.status}</b> <span className="text-navy/50">{h.by}, {when(h.at)}</span>{h.note && <p className="text-navy/65">{h.note}</p>}</li>)}</ol>
          </section>
        </div>
      </div>
    </div>
  );
}

function Prices({ id, packs, approved, onSaved }: { id: string; packs: Pack[]; approved: boolean; onSaved: () => void }) {
  const [v, setV] = useState<Record<string, string>>(() => Object.fromEntries(packs.map((p) => [p.product + p.sku, p.price === null ? "" : String(p.price)])));
  const [pct, setPct] = useState("");
  const [busy, setBusy] = useState(false);
  const changed = packs.filter((p) => (v[p.product + p.sku] || "") !== (p.price === null ? "" : String(p.price)));
  return (
    <section className={card}>
      <h2 className="text-[17px]">Wholesale prices for this business</h2>
      <p className="mt-1 text-[13.5px] text-navy/55">Only this business sees these prices. An empty box shows as &quot;Request price&quot; and can&apos;t be ordered.{!approved && " You can set them now. They'll see them once approved."}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-[13.5px]">
        <label htmlFor="pct">Fill every box with the shop price less</label>
        <input id="pct" type="number" min={0} max={90} className="field !w-20 !py-2" value={pct} onChange={(e) => setPct(e.target.value)} /> %
        <button type="button" className="btn-ghost !py-2" disabled={pct === ""} onClick={() => setV(Object.fromEntries(packs.map((p) => [p.product + p.sku, String(Math.max(1, Math.round(p.retail * (1 - Math.min(90, Math.max(0, Number(pct))) / 100))))])))}>Fill</button>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead><tr>{["Flavour", "Pack", "Stock", "Shop price", "Their price ₹"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>{packs.map((p) => { const k = p.product + p.sku; return (
            <tr key={k} className="border-t border-[#f1eae0]"><td className={td}><b>{p.name}</b></td><td className={td}>{p.size}</td><td className={td}>{p.stock}</td><td className={td}>{inr(p.retail)}</td><td className="px-4 py-2"><input type="number" min={1} step="any" aria-label={`Price for ${p.name}`} className="field !w-28 !py-2" value={v[k] ?? ""} onChange={(e) => setV({ ...v, [k]: e.target.value })} placeholder="Not set" /></td></tr>
          ); })}</tbody>
        </table>
        {!packs.length && <p className="py-6 text-sm text-navy/55">No 4 litre packs in your products yet.</p>}
      </div>
      <button
        className="btn-primary mt-4" disabled={busy || !changed.length}
        onClick={async () => {
          setBusy(true);
          try { await api(`/api/admin/trade/${id}`, "PUT", { prices: changed.map((p) => ({ product: p.product, sku: p.sku, price: v[p.product + p.sku] ? Number(v[p.product + p.sku]) : null })) }); toast("Prices saved"); onSaved(); } catch (e) { toast((e as Error).message, "error"); } finally { setBusy(false); }
        }}
      >{busy && <Loader2 size={15} className="animate-spin" />} Save prices{changed.length > 0 && ` (${changed.length} changed)`}</button>
    </section>
  );
}

function Options({ a, id, onSaved }: { a: Acc; id: string; onSaved: () => void }) {
  const [s, setS] = useState({ allowPayOnDelivery: a.allowPayOnDelivery, kind: a.kind, adminNotes: a.adminNotes ?? "" });
  return (
    <section className={card}>
      <h2 className="text-[17px]">Account options</h2>
      <label className="mt-4 flex items-center gap-2.5 text-[14px]"><input type="checkbox" className="size-4" checked={s.allowPayOnDelivery} onChange={(e) => setS({ ...s, allowPayOnDelivery: e.target.checked })} /> May pay on delivery</label>
      <label className="label mt-4" htmlFor="tk">Type</label>
      <select id="tk" className="field" value={s.kind} onChange={(e) => setS({ ...s, kind: e.target.value as Acc["kind"] })}><option value="retailer">Retailer</option><option value="distributor">Distributor</option></select>
      <label className="label mt-4" htmlFor="tp">Private notes (only staff see these)</label>
      <textarea id="tp" rows={3} className="field" value={s.adminNotes} onChange={(e) => setS({ ...s, adminNotes: e.target.value })} />
      <button className="btn-ghost mt-3" onClick={async () => { try { await api(`/api/admin/trade/${id}`, "POST", { action: "options", ...s }); toast("Saved"); onSaved(); } catch (e) { toast((e as Error).message, "error"); } }}>Save options</button>
    </section>
  );
}
