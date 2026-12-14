"use client";
import { useEffect, useState } from "react";
import { AdminCrud } from "@/components/admin/AdminCrud";
import { api, Pill } from "@/components/admin/ui";
import { inr } from "@/lib/site";
import { computeDeliveryCharges, DEFAULT_PRICING, type DeliveryPricing } from "@/lib/delivery-fee";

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
        try {
          const cur = await api<{ settings: any }>("/api/admin/settings");
          await api("/api/admin/settings", "PUT", { delivery: { ...s, pricing: cur.settings.delivery.pricing } });
          setMsg("Saved");
        } catch (err) { setMsg((err as Error).message); setCanEdit(false); }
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

function DeliveryCharges() {
  const [d, setD] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [tryKm, setTryKm] = useState(12);
  const [tryValue, setTryValue] = useState(500);
  useEffect(() => { api<{ settings: any }>("/api/admin/settings").then((r) => setD(r.settings.delivery)); }, []);
  if (!d) return null;
  const p: DeliveryPricing = { ...DEFAULT_PRICING, ...d.pricing };
  const set = (k: keyof DeliveryPricing, v: unknown) => setD({ ...d, pricing: { ...p, [k]: v } });
  const num = (k: keyof DeliveryPricing, label: string, help?: string, step = "1") => (
    <div>
      <span className="label">{label}</span>
      <input type="number" step={step} min={0} className="field" value={p[k] as number} onChange={(e) => set(k, e.target.value === "" ? "" : Number(e.target.value))} />
      {help && <p className="mt-1 text-xs text-navy/50">{help}</p>}
    </div>
  );
  const c = computeDeliveryCharges(tryKm, { ...p, freeKm: Number(p.freeKm) || 0, perKm: Number(p.perKm) || 0, maxFee: Number(p.maxFee) || 0, freeAbove: Number(p.freeAbove) || 0, handlingFee: Number(p.handlingFee) || 0, gstPercent: Number(p.gstPercent) || 0 }, tryValue);
  return (
    <form
      className="mb-10 grid gap-4 rounded-2xl bg-card p-6 md:grid-cols-4"
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          // Re-read operations so this save never overwrites a change made in the form above.
          const cur = await api<{ settings: any }>("/api/admin/settings");
          await api("/api/admin/settings", "PUT", { delivery: { ...cur.settings.delivery, pricing: p } });
          setMsg("Saved. New quotes use these charges straight away.");
        } catch (err) { setMsg((err as Error).message); }
      }}
    >
      <div className="md:col-span-4">
        <h2 className="font-serif text-2xl">Delivery charges</h2>
        <p className="text-sm text-navy/55">Free up to the free distance, then a fee per km (part km counts as a full km), with GST added on top of the fee. Item prices stay GST-inclusive.</p>
      </div>
      <label className="flex items-center gap-2 text-sm md:col-span-4"><input type="checkbox" checked={!!p.enabled} onChange={(e) => set("enabled", e.target.checked)} /> Charge by distance (off = use the flat fee on each zone below)</label>
      <div className="md:col-span-2"><span className="label">Store name (shown to customers)</span><input className="field" value={p.storeName} onChange={(e) => set("storeName", e.target.value)} /></div>
      {num("storeLat", "Store latitude", "From Google Maps: right-click the store → copy the first number.", "0.000001")}
      {num("storeLng", "Store longitude", undefined, "0.000001")}
      {num("freeKm", "Free delivery up to (km)")}
      {num("perKm", "Charge per km after that (₹)")}
      {num("gstPercent", "GST on delivery (%)", "18% is what Swiggy and Zomato charge on delivery since Sept 2025. Confirm the right rate with your CA.", "0.5")}
      {num("maxFee", "Highest delivery fee (₹, 0 = no cap)", "Before GST. Useful for far Telangana orders.")}
      {num("freeAbove", "Free delivery on orders above (₹, 0 = never)", "Item value after discount.")}
      {num("handlingFee", "Other fee per order (₹, 0 = off)", "e.g. packaging or ice pack. GST is added to it too.")}
      <div className="md:col-span-2"><span className="label">Other fee name</span><input className="field" value={p.handlingLabel} onChange={(e) => set("handlingLabel", e.target.value)} /></div>

      <div className="rounded-xl bg-ivory p-4 text-sm md:col-span-4">
        <p className="font-semibold">Try it</p>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2">Distance <input type="number" min={0} step="0.1" className="field !w-24 !py-1.5" value={tryKm} onChange={(e) => setTryKm(Number(e.target.value))} /> km</label>
          <label className="flex items-center gap-2">Items worth ₹ <input type="number" min={0} className="field !w-28 !py-1.5" value={tryValue} onChange={(e) => setTryValue(Number(e.target.value))} /></label>
        </div>
        <p className="mt-3 tabular-nums">
          {c.waived ? "Delivery waived (order above the free limit)" : c.chargeableKm ? `${c.chargeableKm} km × ₹${c.perKm} = ${inr(c.deliveryFee)}${c.capped ? " (capped)" : ""}` : `Within ${c.freeKm} km: free`}
          {!!c.handlingFee && ` · ${c.handlingLabel} ${inr(c.handlingFee)}`}
          {` · GST ${c.gstPercent}% ${inr(c.gst)}`}
          {" · "}<b>Customer pays {inr(c.total)} on top of the items</b>
        </p>
      </div>
      <div className="flex items-center gap-3 md:col-span-4"><button className="btn-primary !py-2.5">Save delivery charges</button>{msg && <span className="text-sm">{msg}</span>}</div>
    </form>
  );
}

export default function Delivery() {
  return (
    <div>
      <DeliverySettings />
      <DeliveryCharges />
      <AdminCrud
        resource="zones"
        title="Delivery zones"
        sub="Only PIN codes listed in an active zone can check out. While 'Charge by distance' is on, the zone fee and free-above amount are not used (minimum order still is). PINs outside Telangana always see the 'we don't deliver here' message with your phone numbers."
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
