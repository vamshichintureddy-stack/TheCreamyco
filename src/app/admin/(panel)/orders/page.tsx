"use client";
import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Download, Loader2, Search, MapPin, Navigation, Banknote, CreditCard, ChevronRight } from "lucide-react";
import clsx from "clsx";
import { api, PageTitle, Pill, th, td } from "@/components/admin/ui";
import { inr } from "@/lib/site";
import { ORDER_STATUSES } from "@/lib/order-statuses";
import { mapsLink } from "@/lib/maps";


type Addr = { name?: string; house?: string; street?: string; area?: string; city?: string; district?: string; pincode?: string; landmark?: string; lat?: number; lng?: number };
type O = {
  channel?: string; trade?: { businessName?: string };
  _id: string; orderNo: string; customer: { name: string; mobile: string }; items: { name: string; qty: number; variantLabel: string }[];
  total: number; paymentStatus: string; paymentMethod?: string; razorpayPaymentId?: string; status: string; zone?: { name: string };
  address?: Addr; deliveryLocation?: { mapsUrl?: string; distanceKm?: number }; createdAt: string;
};

const TABS = [
  { k: "", label: "All orders" },
  { k: "new", label: "New · to accept" },
  { k: "active", label: "In progress" },
  { k: "wholesale", label: "Wholesale" },
  { k: "retail", label: "Retail" },
  { k: "cod", label: "Pay on delivery" },
] as const;

export default function Orders() {
  const [rows, setRows] = useState<O[] | null>(null);
  const [tab, setTab] = useState<string>("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [payment, setPayment] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const extra: Record<string, string> = tab === "cod" ? { method: "cod" } : tab === "wholesale" || tab === "retail" ? { channel: tab } : tab ? { stage: tab } : {};
  const query = new URLSearchParams(Object.entries({ q, status, payment, from, to, ...extra }).filter(([, v]) => v)).toString();
  const load = useCallback(async () => {
    setRows(null);
    setRows((await api<{ orders: O[] }>(`/api/admin/orders?${query}`)).orders);
  }, [query]);
  useEffect(() => { load(); }, [status, payment, from, to, tab]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <PageTitle title="Orders" sub="Newest first. Every order shows where it's going. Click one to accept it, update its status or open the route.">
        <a href={`/api/admin/orders/export?${query}`} className="btn-ghost !py-2.5"><Download size={16} /> CSV</a>
        <a href={`/api/admin/orders/export?${query}&format=xlsx`} className="btn-primary !py-2.5"><Download size={16} /> Excel</a>
      </PageTitle>

      <div className="mb-4 flex flex-wrap gap-1 rounded-2xl border border-[#e8e0f6] bg-white p-1 sm:inline-flex">
        {TABS.map((t) => (
          <button key={t.k} onClick={() => setTab(t.k)} className={clsx("relative rounded-xl px-4 py-2 text-[13px] font-semibold transition-colors", tab === t.k ? "text-white" : "text-ink/60 hover:text-ink")}>
            {tab === t.k && <motion.span layoutId="orders-tab" className="absolute inset-0 rounded-xl bg-[#5a22b8]" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
            <span className="relative">{t.label}</span>
          </button>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-navy/40" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Order no, name or mobile" className="field !w-64 !py-2 !pl-9" />
        </form>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="field !w-auto !py-2"><option value="">All statuses</option>{ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <select value={payment} onChange={(e) => setPayment(e.target.value)} className="field !w-auto !py-2"><option value="">All payments</option>{[["pending", "pending (online)"], ["cod_pending", "cash to collect"], ["paid", "paid"], ["failed", "failed"], ["refund_initiated", "refund initiated"], ["refunded", "refunded"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="field !w-auto !py-2" aria-label="From" />
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="field !w-auto !py-2" aria-label="To" />
      </div>

      <div className="overflow-x-auto rounded-2xl bg-card">
        <table className="w-full min-w-[1080px] text-sm">
          <thead><tr>{["Order", "Customer", "Deliver to", "Items", "Total", "Payment", "Status", ""].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>
            {rows === null ? (
              <tr><td colSpan={8} className="p-10 text-center"><Loader2 className="mx-auto animate-spin text-navy/40" /></td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={8} className="p-12 text-center text-navy/50">No orders here.</td></tr>
            ) : rows.map((o, i) => {
              const a = o.address ?? {};
              const cod = o.paymentMethod === "cod";
              return (
                <motion.tr key={o._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.025, 0.35) }} className="border-t border-[#f1eae0]">
                  <td className={td}>
                    <Link href={`/admin/orders/${o._id}`} className="font-bold text-[#3a1285] hover:underline">{o.orderNo}</Link>
                    <p className="mt-0.5 whitespace-nowrap text-[11.5px] text-navy/45">{new Date(o.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}</p>
                  </td>
                  <td className={td}>{o.channel === "wholesale" && <span className="mb-1 block"><Pill v="wholesale" /></span>}<span className="font-semibold">{o.trade?.businessName || o.customer?.name}</span><br /><a href={`tel:+91${o.customer?.mobile}`} className="text-xs text-navy/55 hover:underline">{o.customer?.mobile}</a></td>
                  <td className={`${td} max-w-72`}>
                    <div className="flex gap-2">
                      <MapPin size={15} className="mt-0.5 shrink-0 text-[#5a22b8]" />
                      <div className="min-w-0">
                        <p className="font-semibold leading-snug">{[a.area, a.city].filter(Boolean).join(", ") || "—"}{a.pincode && <span className="ml-1.5 rounded-md bg-[#f5f0fe] px-1.5 py-0.5 text-[11px] font-bold tabular-nums">{a.pincode}</span>}</p>
                        <p className="truncate text-xs text-navy/50" title={[a.house, a.street, a.landmark].filter(Boolean).join(", ")}>{[a.house, a.street].filter(Boolean).join(", ")}{a.landmark && ` · near ${a.landmark}`}</p>
                        <a href={mapsLink(a)} target="_blank" rel="noreferrer" className="mt-0.5 inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#5a22b8] hover:underline"><Navigation size={11} /> Map{typeof o.deliveryLocation?.distanceKm === "number" && ` · ${o.deliveryLocation.distanceKm} km`}</a>
                      </div>
                    </div>
                  </td>
                  <td className={`${td} max-w-56 text-xs text-navy/70`}>{o.items.map((it) => `${it.name} (${it.variantLabel}) ×${it.qty}`).join(", ")}</td>
                  <td className={`${td} font-bold tabular-nums`}>{inr(o.total)}</td>
                  <td className={td}>
                    <span className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-navy/55">{cod ? <><Banknote size={12} /> Cash</> : <><CreditCard size={12} /> Online</>}</span>
                    <Pill v={o.paymentStatus} />
                  </td>
                  <td className={td}><Pill v={o.status} /></td>
                  <td className={td}><Link href={`/admin/orders/${o._id}`} aria-label={`Open ${o.orderNo}`} className="grid size-8 place-items-center rounded-lg text-navy/40 hover:bg-[#f5f0fe] hover:text-[#5a22b8]"><ChevronRight size={17} /></Link></td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
