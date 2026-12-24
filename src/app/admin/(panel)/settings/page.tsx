"use client";
import { useEffect, useState } from "react";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import { api, PageTitle } from "@/components/admin/ui";

export default function Settings() {
  const [s, setS] = useState<any>(null);
  const [integ, setInteg] = useState<Record<string, string | boolean>>({});
  const [msg, setMsg] = useState("");
  useEffect(() => { api<{ settings: any; integrations: any }>("/api/admin/settings").then((r) => { setS(r.settings); setInteg(r.integrations); }); }, []);
  if (!s) return <Loader2 className="animate-spin" />;
  const field = (group: string, k: string, label: string) => (
    <div><label className="label">{label}</label><input className="field" value={s[group]?.[k] ?? ""} onChange={(e) => setS({ ...s, [group]: { ...s[group], [k]: e.target.value } })} /></div>
  );
  const toggle = (k: string, label: string) => (
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!s.notify[k]} onChange={(e) => setS({ ...s, notify: { ...s.notify, [k]: e.target.checked } })} /> {label}</label>
  );
  return (
    <form onSubmit={async (e) => { e.preventDefault(); try { await api("/api/admin/settings", "PUT", { company: s.company, social: s.social, taxPercent: s.taxPercent, notify: s.notify, seo: s.seo ?? {}, invoice: s.invoice, wholesale: { minUnits: Number(s.wholesale?.minUnits) || 0 } }); setMsg("Settings saved."); } catch (err) { setMsg((err as Error).message); } }}>
      <PageTitle title="Settings" sub="Secret API keys are set as environment variables on the server and are never shown here.">
        <button className="btn-primary !py-2.5">Save settings</button>
      </PageTitle>
      {msg && <p className="mb-4 rounded-xl bg-ivory p-3 text-sm">{msg}</p>}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="grid gap-4 rounded-2xl bg-card p-6 md:grid-cols-2">
          <h2 className="font-serif text-2xl md:col-span-2">Company & contact</h2>
          {field("company", "name", "Company name")}{field("company", "email", "Email")}{field("company", "phone", "Phone")}{field("company", "phone2", "Additional phone")}{field("company", "whatsapp", "WhatsApp (with 91)")}
          <div className="md:col-span-2">{field("company", "address", "Address")}</div>
          {field("company", "companyMap", "Company map link")}{field("company", "storeMap", "Store map link")}
          <h2 className="mt-4 font-serif text-2xl md:col-span-2">Invoice</h2>
          <p className="-mt-2 text-xs text-navy/50 md:col-span-2">Printed on every invoice. Bank details and the QR code show only while a bill is waiting for payment. If you change the UPI ID, a new QR code is made for it.</p>
          {field("invoice", "legalName", "Legal name")}{field("invoice", "business", "Business")}{field("invoice", "location", "Location")}{field("invoice", "bankName", "Bank name")}{field("invoice", "accountName", "Account name")}{field("invoice", "accountNo", "Account number")}{field("invoice", "branch", "Branch")}{field("invoice", "ifsc", "IFSC code")}{field("invoice", "upi", "UPI ID")}
          <div className="md:col-span-2"><label className="label" htmlFor="inv-terms">Terms and conditions, one per line</label><textarea id="inv-terms" rows={4} className="field" value={s.invoice?.terms ?? ""} onChange={(e) => setS({ ...s, invoice: { ...s.invoice, terms: e.target.value } })} /></div>
        </div>
        <div className="space-y-6">
          <div className="grid gap-4 rounded-2xl bg-card p-6">
            <h2 className="font-serif text-2xl">Social links</h2>
            <p className="-mt-2 text-xs text-navy/50">Icons only appear in the footer once a link is set.</p>
            {field("social", "instagram", "Instagram URL")}{field("social", "facebook", "Facebook URL")}{field("social", "youtube", "YouTube URL")}
          </div>
          <div className="grid gap-3 rounded-2xl bg-card p-6">
            <h2 className="font-serif text-2xl">Order notifications</h2>
            {toggle("adminWhatsapp", "WhatsApp admins on new paid orders")}{toggle("adminEmail", "Email admin on new orders, enquiries, refunds & low stock")}{toggle("customerEmail", "Email customers (confirmation & status)")}{toggle("customerWhatsapp", "WhatsApp customers who opted in")}
          </div>
          <div className="grid gap-3 rounded-2xl bg-card p-6">
            <h2 className="font-serif text-2xl">Tax</h2>
            <div><label className="label">GST % included in prices (0 until GST is configured)</label><input type="number" className="field" value={s.taxPercent} onChange={(e) => setS({ ...s, taxPercent: Number(e.target.value) })} /></div>
            <p className="text-xs text-navy/50">GST on delivery charges is set under Delivery → Delivery charges.</p>
          </div>
          <div className="grid gap-3 rounded-2xl bg-card p-6">
            <h2 className="font-serif text-2xl">Wholesale orders</h2>
            <div><label className="label">Fewest cartons in one wholesale order (0 for no minimum)</label><input type="number" min={0} className="field" value={s.wholesale?.minUnits ?? 0} onChange={(e) => setS({ ...s, wholesale: { minUnits: e.target.value } })} /></div>
          </div>
          <div className="grid gap-4 rounded-2xl bg-card p-6">
            <h2 className="font-serif text-2xl">Google</h2>
            {field("seo", "title", "Homepage title in Google (optional)")}
            {field("seo", "description", "Homepage description in Google (optional)")}
            {field("seo", "gaId", "Google Analytics ID (starts with G-)")}
            {field("seo", "searchConsole", "Google Search Console code (HTML tag)")}
          </div>
          <div className="rounded-2xl bg-card p-6">
            <h2 className="font-serif text-2xl">Integrations</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {Object.entries(integ).map(([k, v]) => (
                <li key={k} className="flex items-center gap-2">{v === true || (typeof v === "string" && v.startsWith("Configured")) ? <CheckCircle2 size={16} className="text-emerald-600" /> : <XCircle size={16} className="text-cocoa" />}<b className="capitalize">{k}</b>: {typeof v === "boolean" ? (v ? "configured" : "not configured") : v}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </form>
  );
}
