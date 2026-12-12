"use client";
import { useEffect, useState } from "react";
import { AdminCrud } from "@/components/admin/AdminCrud";
import { api, Pill } from "@/components/admin/ui";
import { inr } from "@/lib/site";

function DeliverySettings() {
  const [s, setS] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [canEdit, setCanEdit] = useState(true);
  useEffect(() => { api<{ settings: any }>("/api/admin/settings").then((r) => setS(r.settings.delivery)); }, []);
  if (!s) return null;
  return (
    <form
      className="mb-10 grid gap-4 rounded-2xl bg-card p-6 md:grid-cols-4"
      onSubmit={async (e) => {
        e.preventDefault();
        try { await api("/api/admin/settings", "PUT", { delivery: s }); setMsg("Saved"); } catch (err) { setMsg((err as Error).message); setCanEdit(false); }
      }}
    >
      <h2 className="font-serif text-2xl md:col-span-4">Operations</h2>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.acceptingOrders} onChange={(e) => setS({ ...s, acceptingOrders: e.target.checked })} /> Accepting orders</label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.paused} onChange={(e) => setS({ ...s, paused: e.target.checked })} /> Pause all deliveries</label>
      <div><span className="label">Opens (IST)</span><input type="time" className="field" value={s.openTime} onChange={(e) => setS({ ...s, openTime: e.target.value })} /></div>
      <div><span className="label">Closes (IST)</span><input type="time" className="field" value={s.closeTime} onChange={(e) => setS({ ...s, closeTime: e.target.value })} /></div>
      <div className="md:col-span-4"><span className="label">Temporary restriction message (shown when paused / not accepting)</span><input className="field" value={s.restrictionMessage ?? ""} onChange={(e) => setS({ ...s, restrictionMessage: e.target.value })} /></div>
      <div className="flex items-center gap-3 md:col-span-4"><button className="btn-primary !py-2.5" disabled={!canEdit}>Save operations</button>{msg && <span className="text-sm">{msg}</span>}</div>
    </form>
  );
}

export default function Delivery() {
  return (
    <div>
      <DeliverySettings />
      <AdminCrud
        resource="zones"
        title="Delivery zones"
        sub="Only PIN codes listed in an active zone can check out. PINs outside Telangana always see the 'we don't deliver here' message with your phone numbers."
        createLabel="Add zone"
        defaults={{ name: "", code: "", pincodes: [], active: true, fee: 0, freeAbove: 0, minOrder: 0, etaLabel: "", etaMinutes: 0 }}
        fields={[
          { name: "name", label: "Zone name" },
          { name: "code", label: "Code (A, B…)" },
          { name: "etaLabel", label: "Delivery estimate shown to customers", help: "e.g. Within 40 minutes" },
          { name: "etaMinutes", label: "Estimate in minutes", type: "number" },
          { name: "fee", label: "Delivery fee (₹)", type: "number" },
          { name: "freeAbove", label: "Free delivery above (₹, 0 = never)", type: "number" },
          { name: "minOrder", label: "Minimum order (₹)", type: "number" },
          { name: "active", label: "Active", type: "checkbox", help: "Zone is accepting deliveries" },
          { name: "pincodes", label: "Serviceable PIN codes", type: "list", help: "Separate with commas, spaces or new lines." },
          { name: "note", label: "Internal note", type: "textarea" },
        ]}
        columns={[
          { key: "code", label: "Code" },
          { key: "name", label: "Zone" },
          { key: "etaLabel", label: "Estimate" },
          { key: "fee", label: "Fee", render: (r) => `${inr(r.fee)}${r.freeAbove ? ` · free ≥ ${inr(r.freeAbove)}` : ""}` },
          { key: "minOrder", label: "Min order", render: (r) => inr(r.minOrder) },
          { key: "pincodes", label: "PINs", render: (r) => <span title={r.pincodes.join(", ")}>{r.pincodes.length} PIN codes</span> },
          { key: "active", label: "Active", render: (r) => <Pill v={r.active} /> },
        ]}
      />
    </div>
  );
}
