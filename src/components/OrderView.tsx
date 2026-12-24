import Link from "next/link";
import { ArrowRight, Download, MapPin, CreditCard, Truck, RotateCcw } from "lucide-react";
import { OrderTracker } from "./OrderTracker";
import { CancelOrder } from "./account/CancelOrder";
import { ItemThumb } from "./shop/ItemThumb";
import { inr } from "@/lib/site";
import { DeliveryBillRows } from "./shop/DeliveryBillRows";
import { ReviewOrder } from "./reviews/ReviewOrder";
import type { BillSource } from "@/lib/delivery-fee";
import { CUSTOMER_CANCELLABLE } from "@/lib/orders";
import { hasInvoice, invoiceUrl } from "@/lib/invoice-state";

export type OrderDoc = {
  _id: string; orderNo: string; invoiceNo?: string; status: string; paymentStatus: string; createdAt: string; paidAt?: string;
  customer: { name: string; email: string; mobile: string };
  address: Record<string, string | number | undefined>; instructions?: string;
  trade?: { businessName?: string; gst?: string }; channel?: string;
  items: { product?: string; name: string; variantLabel: string; qty: number; price: number; lineTotal: number }[];
  subtotal: number; discount: number; couponCode?: string; deliveryFee: number; handlingFee?: number; deliveryGst?: number; charges?: BillSource["charges"]; tax: number; total: number;
  zone?: { name: string; etaLabel: string };
  deliveryLocation?: {
    originHub?: string;
    originPincode?: string;
    region?: string;
    area?: string;
    district?: string;
    distanceKm?: number;
    etaLabel?: string;
    tierLabel?: string;
    aiAnalysis?: string;
    locationSource?: string;
    mapsUrl?: string;
  };
  razorpayPaymentId?: string; paymentMethod?: string; history: { status: string; at: string; note?: string }[];
  deliveryInfo?: { partner?: string; contact?: string; note?: string }; user?: string;
};

const PAY_LABEL: Record<string, string> = { cod_pending: "Pay on delivery", pending: "Confirming", paid: "Paid", failed: "Failed", refund_initiated: "Refund initiated", refunded: "Refunded", partially_refunded: "Partly refunded" };
const when = (d: string) => new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });

function Headline({ o }: { o: OrderDoc }) {
  const first = (o.customer?.name || "").trim().split(/\s+/)[0];
  if (o.paymentStatus === "cod_pending" && o.status === "Order Placed")
    return (
      <>
        Thank you{first ? `, ${first}` : ""}.<br /> <em className="font-medium text-toffee">Pay in cash when it arrives.</em>
      </>
    );
  if (o.paymentStatus === "pending")
    return (
      <>
        Confirming your <em className="font-medium text-toffee">payment…</em>
      </>
    );
  if (o.paymentStatus === "failed")
    return (
      <>
        That payment <em className="font-medium text-toffee">didn&apos;t go through.</em>
      </>
    );
  if (o.status === "Payment Confirmed")
    return (
      <>
        Thank you{first ? `, ${first}` : ""}.<br /> <em className="font-medium text-toffee">Your order is in.</em>
      </>
    );
  return <>{o.status}.</>;
}

export function OrderView({ o, owner, accessKey }: { o: OrderDoc; owner: boolean; accessKey?: string }) {
  const a = o.address;
  const paid = o.paymentStatus !== "cod_pending" && hasInvoice(o);
  const eta = o.deliveryLocation?.etaLabel || o.zone?.etaLabel;
  return (
    <div className="text-ink">
      {/* ---------- headline ---------- */}
      <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="eyebrow !text-toffee">Order {o.orderNo}</p>
          <h1 className="mt-4 max-w-3xl text-[clamp(2.3rem,4.8vw,4rem)] font-medium leading-[1.03] tracking-[-0.03em]">
            <Headline o={o} />
          </h1>
          <p className="mt-4 text-[15px] text-ink/60">
            Placed {when(o.createdAt)}
            {(paid || o.paymentStatus === "cod_pending") && eta && <> · expected {eta.toLowerCase()}</>}
          </p>
          {o.paymentStatus === "pending" && <p className="mt-2 text-[14px] text-ink/55">This page updates by itself as soon as Razorpay confirms it.</p>}
          {o.paymentStatus === "failed" && (
            <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-ink/65">Your basket is still saved, so you can try again with another method.</p>
          )}
        </div>
        {paid && (
          <div aria-hidden className="hidden select-none rounded-full border-[3px] border-double border-leaf/70 px-6 py-4 text-center text-leaf md:block">
            <p className="text-[13px] font-bold ">The Creamy Co</p>
            <p className="font-serif text-[34px] font-medium leading-none tracking-[0.12em]">{PAY_LABEL[o.paymentStatus].toUpperCase()}</p>
            <p className="mt-1 text-[11px] font-semibold tabular-nums">{new Date(o.paidAt || o.createdAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric" })}</p>
          </div>
        )}
      </div>

      {/* ---------- actions ---------- */}
      <div className="mt-8 flex flex-wrap items-center gap-3">
        {hasInvoice(o) && (
          <a href={invoiceUrl(o._id, accessKey)} download className="inline-flex items-center gap-2 rounded-lg bg-cta px-6 py-3 text-[14px] font-semibold text-oncta transition hover:bg-white">
            <Download size={15} /> Download invoice
          </a>
        )}
        {o.paymentStatus === "failed" && (
          <Link href="/checkout" className="inline-flex items-center gap-2 rounded-lg bg-cta px-6 py-3 text-[14px] font-semibold text-oncta transition hover:bg-white">
            <RotateCcw size={15} /> Try paying again
          </Link>
        )}
        <Link href="/products" className="inline-flex items-center gap-2 rounded-lg border border-ink/20 px-6 py-3 text-[14px] font-semibold transition hover:border-ink">
          Keep browsing <ArrowRight size={15} />
        </Link>
        {owner && CUSTOMER_CANCELLABLE.includes(o.status) && o.paymentStatus !== "failed" && <CancelOrder id={o._id} paid={o.paymentStatus === "paid"} />}
      </div>

      {o.status === "Delivered" && (owner || accessKey) && (
        <ReviewOrder order={o._id} k={accessKey} customer={o.customer?.name ?? ""} items={o.items.filter((i) => i.product).map((i) => ({ product: String(i.product), name: i.name }))} />
      )}

      {/* ---------- tracker ---------- */}
      <div className="card mt-10 p-6 md:p-8">
        <OrderTracker status={o.status} paymentStatus={o.paymentStatus} />
      </div>
      {o.deliveryInfo?.partner && (
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-ink/10 bg-mint/60 p-5 text-[14px]">
          <Truck size={17} className="mt-0.5 shrink-0 text-leaf" />
          <div>
            <b>{o.deliveryInfo.partner}</b> {o.deliveryInfo.contact && <>· {o.deliveryInfo.contact}</>}
            {o.deliveryInfo.note && <p className="mt-1 text-ink/60">{o.deliveryInfo.note}</p>}
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* ---------- items + receipt ---------- */}
        <div className="receipt-edge rounded-t-[22px] border border-b-0 border-ink/10 bg-surface p-6 shadow-[0_18px_40px_-26px_rgba(0,0,0,0.35)] md:p-8">
          <div className="flex items-baseline justify-between">
            <h2 className="font-serif text-[26px] font-medium">What you ordered</h2>
            </div>
          <ul className="mt-5 divide-y divide-ink/10 border-y border-ink/10">
            {o.items.map((i, k) => (
              <li key={k} className="flex items-center gap-4 py-4">
                <ItemThumb name={i.name} variantLabel={i.variantLabel} className="size-16" />
                <span className="min-w-0 flex-1">
                  <span className="block font-serif text-[19px] font-medium leading-tight">{i.name}</span>
                  <span className="text-[13px] text-ink/55">
                    {i.variantLabel} · {i.qty} × {inr(i.price)}
                  </span>
                </span>
                <span className="font-semibold tabular-nums">{inr(i.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <dl className="ml-auto mt-5 max-w-sm space-y-2 text-[14.5px]">
            <div className="flex justify-between"><dt className="text-ink/65">Subtotal</dt><dd className="tabular-nums">{inr(o.subtotal)}</dd></div>
            {!!o.discount && <div className="flex justify-between text-leaf"><dt>Discount {o.couponCode && `(${o.couponCode})`}</dt><dd className="tabular-nums">− {inr(o.discount)}</dd></div>}
            <DeliveryBillRows o={o} />
            {!!o.tax && <div className="flex justify-between text-[12.5px] text-ink/50"><dt>GST included in item prices</dt><dd className="tabular-nums">{inr(o.tax)}</dd></div>}
            <div className="flex items-baseline justify-between border-t border-dashed border-ink/25 pt-3">
              <dt className="font-semibold">{paid ? "Total paid" : "Total"}</dt>
              <dd className="font-serif text-[28px] font-medium tabular-nums">{inr(o.total)}</dd>
            </div>
          </dl>
        </div>

        {/* ---------- side ---------- */}
        <div className="space-y-4">
          <div className="card p-6 text-[14px]">
            <p className="label flex items-center gap-1.5"><CreditCard size={13} /> Payment</p>
            <p className={`font-serif text-[22px] font-medium ${paid ? "text-leaf" : o.paymentStatus === "failed" ? "text-berry" : ""}`}>{PAY_LABEL[o.paymentStatus] ?? o.paymentStatus}</p>
            {o.razorpayPaymentId && <p className="mt-1 break-all text-[12px] text-ink/50">Razorpay ref: {o.razorpayPaymentId}</p>}
            {o.paymentStatus === "cod_pending" && <p className="mt-1 text-[13px] text-ink/60">Please keep {inr(o.total)} ready to pay in cash when your order arrives.</p>}
            {o.paymentMethod === "cod" && o.paymentStatus === "paid" && <p className="mt-1 text-[12px] text-ink/50">Paid in cash on delivery</p>}
            {o.paidAt && <p className="text-[12px] text-ink/50">{when(o.paidAt)}</p>}
          </div>
          <div className="card p-6 text-[14px]">
            <p className="label flex items-center gap-1.5"><MapPin size={13} /> Delivering to</p>
            <p className="font-semibold">{a.name} · {a.mobile}</p>
            <p className="mt-1 leading-relaxed text-ink/65">
              {[a.house, a.street, a.area, a.city, a.district, a.state].filter(Boolean).join(", ")}
              {a.pincode ? ` – ${a.pincode}` : ""}
            </p>
            {a.landmark && <p className="text-ink/50">Landmark: {a.landmark}</p>}
            {o.deliveryLocation && typeof o.deliveryLocation.distanceKm === "number" && (
              <p className="mt-3 rounded-xl bg-butter/70 p-3 text-[12.5px] text-ink/70">
                From our {o.deliveryLocation.originHub || "Bahadurpally"} store · {o.deliveryLocation.distanceKm} km · {o.deliveryLocation.etaLabel}
              </p>
            )}
            {a.lat && (
              <a href={o.deliveryLocation?.mapsUrl || `https://www.google.com/maps?q=${a.lat},${a.lng}`} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-[12.5px] font-semibold underline decoration-ink/30 underline-offset-4">
                Open in Google Maps
              </a>
            )}
            {o.instructions && <p className="hand mt-3 text-[15px] leading-tight text-toffee">“{o.instructions}”</p>}
          </div>
        </div>
      </div>
      {owner && (
        <Link href={o.channel === "wholesale" ? "/trade" : "/account"} className="mt-10 inline-block text-[14px] font-semibold underline decoration-ink/25 underline-offset-[6px] hover:decoration-ink">
          ← All my orders
        </Link>
      )}
    </div>
  );
}
