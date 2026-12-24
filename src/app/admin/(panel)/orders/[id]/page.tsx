"use client";
import { hasInvoice, invoiceUrl } from "@/lib/invoice-state";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Download, Phone, MapPin, Navigation, Copy, MessageCircle, Banknote, CreditCard, Check, Clock, Bike, ArrowRight, Landmark, StickyNote } from "lucide-react";
import clsx from "clsx";
import { api, PageTitle, Pill, toast } from "@/components/admin/ui";
import { inr } from "@/lib/site";
import { deliveryBillLines } from "@/lib/delivery-fee";
import { MANUAL_STATUSES } from "@/lib/order-statuses";
import { mapsLink, directionsLink, mapsEmbed } from "@/lib/maps";

const FLOW = ["Order Placed", "Order Accepted", "Preparing", "Ready for Dispatch", "Out for Delivery", "Delivered"];
const NEXT: Record<string, string> = { "Order Placed": "Order Accepted", "Payment Confirmed": "Order Accepted", "Order Accepted": "Preparing", Preparing: "Ready for Dispatch", "Ready for Dispatch": "Out for Delivery", "Out for Delivery": "Delivered" };
const NEXT_LABEL: Record<string, string> = { "Order Accepted": "Accept order", Preparing: "Start preparing", "Ready for Dispatch": "Mark ready for dispatch", "Out for Delivery": "Send out for delivery", Delivered: "Mark delivered" };
const card = "rounded-2xl bg-card p-5 md:p-6";

export default function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [o, setO] = useState<any>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [di, setDi] = useState({ partner: "", contact: "", note: "" });
  const [refund, setRefund] = useState({ amount: "", reason: "", restock: true });

  const load = () => api<{ order: any }>(`/api/admin/orders/${id}`).then((r) => { setO(r.order); setDi({ partner: "", contact: "", note: "", ...r.order.deliveryInfo }); }).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const act = async (fn: () => Promise<unknown>, ok: string) => {
    setErr(""); setBusy(true);
    try { await fn(); toast(ok); await load(); } catch (e) { setErr((e as Error).message); toast((e as Error).message, "error"); } finally { setBusy(false); }
  };

  if (!o) return err ? <p className="text-red-600">{err}</p> : <Loader2 className="animate-spin" />;
  const a = o.address || {};
  const cod = o.paymentMethod === "cod";
  const canFulfil = o.paymentStatus === "paid" || (cod && o.paymentStatus === "cod_pending");
  const step = FLOW.indexOf(o.status === "Payment Confirmed" ? "Order Placed" : o.status);
  const next = canFulfil ? NEXT[o.status] : undefined;
  const fullAddress = [a.house, a.street, a.area, a.city, a.district, a.state].filter(Boolean).join(", ") + (a.pincode ? ` – ${a.pincode}` : "");
  const phone = String(o.customer?.mobile || a.mobile || "").replace(/\D/g, "").slice(-10);
  const setStatus = (s: string) => {
    if (s === "Cancelled" && !confirm("Cancel this order? Stock will be restored. Refund separately if it was paid online.")) return;
    if (s === "Delivered" && cod && o.paymentStatus === "cod_pending" && !confirm(`Mark delivered? This records ${inr(o.total)} as collected in cash.`)) return;
    act(() => api(`/api/admin/orders/${id}`, "PATCH", { status: s, note }), `Status set to ${s}`);
    setNote("");
  };

  return (
    <div>
      <PageTitle title={o.orderNo} sub={`Placed ${new Date(o.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "full", timeStyle: "short" })}`}>
        <span className={clsx("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-bold", cod ? "bg-orange-100 text-orange-800" : "bg-sky-100 text-sky-800")}>{cod ? <><Banknote size={14} /> Cash on delivery</> : <><CreditCard size={14} /> Online payment</>}</span>
        {o.channel === "wholesale" && <Pill v="wholesale" />}
        <Pill v={o.paymentStatus} /> <Pill v={o.status} />
        {hasInvoice(o) && <a href={invoiceUrl(o._id)} download className="btn-ghost !py-2"><Download size={15} /> Invoice</a>}
      </PageTitle>

      {o.stockIssue && <p className="mb-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">Stock ran out before this paid order was confirmed. Contact the customer and refund if it can&apos;t be fulfilled.</p>}
      {o.trade?.businessName && <p className="mb-4 rounded-xl border border-indigo-100 bg-indigo-50 p-4 text-sm">Wholesale order from <Link href={`/admin/trade/${o.trade.account}`} className="font-bold underline">{o.trade.businessName}</Link>{o.trade.gst && <>, GST {o.trade.gst}</>}. Their own prices were used.</p>}
      {err && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</p>}

      {/* ---------- progress + next action ---------- */}
      {!["Cancelled", "Payment Failed", "Refund Initiated", "Refunded"].includes(o.status) && (
        <div className={`${card} mb-5`}>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <ol className="flex flex-1 items-center">
              {FLOW.map((s, i) => (
                <li key={s} className="flex flex-1 items-center last:flex-none">
                  <div className="flex flex-col items-center gap-1.5">
                    <motion.span initial={false} animate={{ scale: i === step ? 1.12 : 1 }} className={clsx("grid size-8 place-items-center rounded-full text-[12px] font-bold", i < step || (i === step && s === "Delivered") ? "bg-[#5a22b8] text-white" : i === step ? "bg-[#f4eadb] text-[#5a22b8] ring-2 ring-[#5a22b8]" : "bg-[#f5f0fe] text-navy/35")}>
                      {i < step || (i === step && s === "Delivered") ? <Check size={15} /> : i + 1}
                    </motion.span>
                    <span className={clsx("hidden text-center text-[11px] font-semibold leading-tight xl:block", i <= step ? "text-ink" : "text-navy/35")}>{s === "Order Placed" ? "Placed" : s}</span>
                  </div>
                  {i < FLOW.length - 1 && (
                    <span className="relative mx-1.5 h-1 flex-1 overflow-hidden rounded-full bg-[#f5f0fe]">
                      <motion.span initial={{ width: 0 }} animate={{ width: i < step ? "100%" : "0%" }} transition={{ duration: 0.5, delay: i * 0.08 }} className="absolute inset-y-0 left-0 bg-[#5a22b8]" />
                    </span>
                  )}
                </li>
              ))}
            </ol>
            {next ? (
              <motion.button whileTap={{ scale: 0.96 }} disabled={busy} onClick={() => setStatus(next)} className="btn-primary !py-3 shrink-0">
                {busy ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />} {NEXT_LABEL[next]}
              </motion.button>
            ) : !canFulfil && o.status !== "Delivered" ? (
              <p className="flex shrink-0 items-center gap-1.5 text-[13px] text-navy/55"><Clock size={15} /> Waiting for online payment</p>
            ) : null}
          </div>
        </div>
      )}

      {/* ---------- deliver to ---------- */}
      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-5 overflow-hidden rounded-2xl bg-card">
        <div className="grid lg:grid-cols-[1.1fr_1fr]">
          <div className="p-5 md:p-6">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#5a22b8]"><MapPin size={14} /> Deliver to</p>
            <p className="mt-2 text-[20px] font-bold leading-tight">{a.name || o.customer?.name}</p>
            <p className="mt-2 text-[15px] leading-relaxed text-ink/80">{[a.house, a.street].filter(Boolean).join(", ")}</p>
            <p className="text-[15px] leading-relaxed text-ink/80">{[a.area, a.city, a.district, a.state].filter(Boolean).join(", ")}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {a.pincode && <span className="rounded-lg bg-[#5a22b8] px-2.5 py-1 text-[13px] font-bold tabular-nums tracking-wide text-white">PIN {a.pincode}</span>}
              {o.zone?.name && <span className="rounded-lg bg-[#f5f0fe] px-2.5 py-1 text-[12px] font-semibold">{o.zone.name}</span>}
              {typeof o.deliveryLocation?.distanceKm === "number" && <span className="rounded-lg bg-[#f5f0fe] px-2.5 py-1 text-[12px] font-semibold">{o.deliveryLocation.distanceKm} km from hub</span>}
              {(o.deliveryLocation?.etaLabel || o.zone?.etaLabel) && <span className="inline-flex items-center gap-1 rounded-lg bg-[#f5f0fe] px-2.5 py-1 text-[12px] font-semibold"><Clock size={12} /> {o.deliveryLocation?.etaLabel || o.zone?.etaLabel}</span>}
            </div>
            {a.landmark && <p className="mt-3 flex items-start gap-1.5 text-[13.5px]"><Landmark size={15} className="mt-0.5 shrink-0 text-navy/45" /> Near <b>{a.landmark}</b></p>}
            {o.instructions && <p className="mt-3 flex items-start gap-1.5 rounded-xl bg-amber-50 p-3 text-[13.5px] text-amber-900"><StickyNote size={15} className="mt-0.5 shrink-0" /> &ldquo;{o.instructions}&rdquo;</p>}
            {typeof a.lat === "number" && <p className="mt-3 text-[12px] text-navy/45">Customer shared their exact location ({a.lat.toFixed(5)}, {a.lng.toFixed(5)}).</p>}

            <div className="mt-5 flex flex-wrap gap-2">
              <a href={directionsLink(a)} target="_blank" rel="noreferrer" className="btn-primary !py-2.5"><Navigation size={15} /> Get directions</a>
              <a href={mapsLink(a)} target="_blank" rel="noreferrer" className="btn-ghost !py-2.5"><MapPin size={15} /> Open in Maps</a>
              <button onClick={() => navigator.clipboard.writeText(`${a.name || o.customer?.name}, ${a.mobile || o.customer?.mobile}\n${fullAddress}${a.landmark ? `\nLandmark: ${a.landmark}` : ""}\n${mapsLink(a)}`).then(() => toast("Address copied"))} className="btn-ghost !py-2.5"><Copy size={15} /> Copy address</button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-[#f1eae0] pt-4">
              <a href={`tel:+91${phone}`} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-[13px] font-semibold text-emerald-800 hover:bg-emerald-100"><Phone size={14} /> Call {o.customer?.mobile}</a>
              <a href={`https://wa.me/91${phone}?text=${encodeURIComponent(`Hi ${o.customer?.name}, this is THE CREAMY CO about your order ${o.orderNo}.`)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-[13px] font-semibold text-emerald-800 hover:bg-emerald-100"><MessageCircle size={14} /> WhatsApp</a>
              {o.customer?.email && <span className="self-center text-[12.5px] text-navy/50">{o.customer.email}</span>}
            </div>
          </div>
          <div className="min-h-[280px] border-t border-[#f1eae0] bg-[#f5f0fe] lg:border-l lg:border-t-0">
            <iframe title="Delivery location map" src={mapsEmbed(a)} className="size-full min-h-[280px]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        </div>
      </motion.section>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <div className={card}>
            <h2 className="text-[17px]">Items</h2>
            <ul className="mt-3 divide-y divide-[#f1eae0]">
              {o.items.map((i: any, k: number) => (
                <li key={k} className="flex items-center gap-3 py-2.5 text-sm">
                  <span className="grid size-8 place-items-center rounded-lg bg-[#f5f0fe] text-[12px] font-bold">×{i.qty}</span>
                  <span className="flex-1"><b>{i.name}</b> · {i.variantLabel} <span className="text-xs text-navy/40">{i.sku}</span></span>
                  <span className="font-semibold tabular-nums">{inr(i.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <dl className="ml-auto mt-3 w-full max-w-xs space-y-1.5 border-t border-[#f1eae0] pt-3 text-sm">
              <div className="flex justify-between text-navy/65"><dt>Subtotal</dt><dd className="tabular-nums">{inr(o.subtotal)}</dd></div>
              {!!o.discount && <div className="flex justify-between text-emerald-700"><dt>Discount {o.couponCode}</dt><dd>−{inr(o.discount)}</dd></div>}
              {deliveryBillLines(o).map((l) => (
                <div key={l.key} className="text-navy/65">
                  <div className="flex justify-between"><dt>{l.label}</dt><dd className="tabular-nums">{l.free ? "Free" : inr(l.amount)}</dd></div>
                  {l.note && <p className="text-xs text-navy/45">{l.note}</p>}
                </div>
              ))}
              <div className="flex justify-between pt-1 text-[16px] font-bold"><dt>Total</dt><dd className="tabular-nums">{inr(o.total)}</dd></div>
            </dl>
          </div>

          <div className={card}>
            <h2 className="text-[17px]">Timeline</h2>
            <ol className="relative mt-4 space-y-4 border-l-2 border-[#efe8fb] pl-5 text-sm">
              {[...(o.history ?? [])].reverse().map((h: any, k: number) => (
                <motion.li key={k} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: k * 0.04 }} className="relative">
                  <span className={clsx("absolute -left-[27px] top-1 size-3 rounded-full ring-4 ring-white", k === 0 ? "bg-[#5a22b8]" : "bg-[#bfaee0]")} />
                  <p className="font-semibold">{h.status} {h.by && <span className="font-normal text-navy/45">· {h.by}</span>}</p>
                  {h.note && <p className="text-navy/60">{h.note}</p>}
                  <p className="text-[11.5px] text-navy/40">{new Date(h.at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}</p>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>

        <div className="space-y-5">
          <div className={card}>
            <h2 className="text-[17px]">Payment</h2>
            {cod ? (
              o.paymentStatus === "cod_pending" ? (
                <div className="mt-3 rounded-xl border border-orange-200 bg-orange-50 p-4">
                  <p className="flex items-center gap-2 text-[13px] font-semibold text-orange-900"><Banknote size={16} /> Collect in cash on delivery</p>
                  <p className="mt-1 text-[26px] font-extrabold tabular-nums text-orange-950">{inr(o.total)}</p>
                  <p className="mt-1 text-[12px] text-orange-900/70">Marking the order delivered records this cash as collected.</p>
                </div>
              ) : (
                <p className="mt-3 flex items-center gap-2 text-sm"><Check size={16} className="text-emerald-600" /> Cash collected{o.paidAt && ` on ${new Date(o.paidAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}`}</p>
              )
            ) : (
              <div className="mt-3 space-y-1 text-[13px] text-navy/65">
                <p>Razorpay payment: <span className="font-mono text-[12px] text-ink">{o.razorpayPaymentId ?? "—"}</span></p>
                <p>Razorpay order: <span className="font-mono text-[12px] text-ink">{o.razorpayOrderId ?? "—"}</span></p>
              </div>
            )}
          </div>

          <div className={card}>
            <h2 className="text-[17px]">Update status</h2>
            {!canFulfil && <p className="mt-2 text-xs text-navy/50">Fulfilment statuses unlock once the online payment is verified.</p>}
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note (optional)" className="field mt-3 !py-2" />
            <div className="mt-3 flex flex-wrap gap-2">
              {MANUAL_STATUSES.map((s) => (
                <button key={s} disabled={busy || o.status === s} onClick={() => setStatus(s)} className={clsx(s === "Cancelled" ? "btn !py-2 border border-red-200 text-red-700 hover:bg-red-50" : "btn-ghost !py-2", o.status === s && "!border-[#5a22b8] !bg-[#f4eadb] !text-[#3a1285]")}>
                  {o.status === s && <Check size={14} />}{s === "Order Accepted" ? "Accept order" : s}
                </button>
              ))}
            </div>
          </div>

          <div className={card}>
            <h2 className="flex items-center gap-2 text-[17px]"><Bike size={18} /> Delivery rider</h2>
            <div className="mt-3 grid gap-2">
              <input className="field !py-2" placeholder="Delivery partner / rider" value={di.partner} onChange={(e) => setDi({ ...di, partner: e.target.value })} />
              <input className="field !py-2" placeholder="Rider's contact number" value={di.contact} onChange={(e) => setDi({ ...di, contact: e.target.value })} />
              <input className="field !py-2" placeholder="Note to customer" value={di.note} onChange={(e) => setDi({ ...di, note: e.target.value })} />
              <button disabled={busy} onClick={() => act(() => api(`/api/admin/orders/${id}`, "PATCH", { deliveryInfo: di }), "Delivery info saved")} className="btn-primary !py-2">Save</button>
            </div>
          </div>

          {o.paymentStatus === "paid" && !cod && (
            <div className={`${card} !border-red-100`}>
              <h2 className="text-[17px]">Refund</h2>
              <div className="mt-3 grid gap-2">
                <input className="field !py-2" type="number" placeholder={`Amount (max ${o.total})`} value={refund.amount} onChange={(e) => setRefund({ ...refund, amount: e.target.value })} />
                <input className="field !py-2" placeholder="Reason" value={refund.reason} onChange={(e) => setRefund({ ...refund, reason: e.target.value })} />
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={refund.restock} onChange={(e) => setRefund({ ...refund, restock: e.target.checked })} /> Restore stock</label>
                <button disabled={busy} onClick={() => { if (confirm("Issue this refund through Razorpay?")) act(() => api(`/api/admin/orders/${id}/refund`, "POST", { amount: refund.amount ? Number(refund.amount) : undefined, reason: refund.reason, restock: refund.restock }), "Refund initiated"); }} className="btn !py-2 bg-red-600 text-white hover:bg-red-700">Initiate refund</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
