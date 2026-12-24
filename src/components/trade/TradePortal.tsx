"use client";
import { hasInvoice, invoiceUrl } from "@/lib/invoice-state";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { FileText, Loader2, LogOut, RotateCcw } from "lucide-react";
import clsx from "clsx";
import { inr } from "@/lib/site";
import { useToast } from "@/lib/store";
import { useTradeOrder } from "@/lib/trade-store";
import { openPayment } from "@/lib/pay-client";
import { BUSINESS_TYPES, type TradeItem } from "@/lib/trade-shared";
import { StudioTile } from "../studio/Studio";
import { DeliveryBillRows } from "../shop/DeliveryBillRows";
import type { BillSource } from "@/lib/delivery-fee";
import { WaButton } from "../WhatsApp";
import { waWholesale } from "@/lib/wa";
import { Qty } from "./Qty";
import { Stock } from "./WholesaleCatalogue";

type Account = { _id: string; applicationId: string; kind: string; fullName: string; businessName: string; mobile: string; email: string; city: string; area: string; pincode: string; businessType: string; gst?: string; address: string; allowPayOnDelivery: boolean };
type Order = { _id: string; orderNo: string; status: string; paymentStatus: string; total: number; createdAt: string; items: { product: string; name: string; sku: string; variantLabel: string; qty: number }[] };
type Quote = BillSource & { subtotal: number; tax: number; total: number; delivery: { serviceable: boolean; message?: string } | null };

async function call<T = Record<string, unknown>>(url: string, method: string, body: unknown): Promise<T> {
  const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "Something went wrong. Please try again.");
  return j as T;
}

const TABS = [["order", "Order"], ["orders", "Past orders"], ["details", "Business details"]] as const;

export function TradePortal({ account, items, orders, minUnits }: { account: Account; items: TradeItem[]; orders: Order[]; minUnits: number }) {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("order");
  const claim = useTradeOrder((s) => s.claim);
  const [ready, setReady] = useState(false);
  useEffect(() => { claim(account._id); setReady(true); }, [account._id, claim]);
  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-[14px] font-semibold text-toffee">{account.kind === "distributor" ? "Distributor" : "Retailer"} account {account.applicationId}</p>
          <h1 className="mt-2 text-[clamp(2.1rem,4.4vw,3.6rem)] font-medium leading-[1.05]">{account.businessName}</h1>
        </div>
        <button
          onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); window.location.assign("/trade/login"); }}
          className="btn-ghost !py-3"
        ><LogOut size={16} /> Sign out</button>
      </header>
      <nav className="no-scrollbar mt-8 flex gap-6 overflow-x-auto border-b border-ink/15" role="tablist">
        {TABS.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={clsx("-mb-px min-h-12 shrink-0 border-b-2 text-[15px] font-semibold transition", tab === k ? "border-ink" : "border-transparent text-ink/55 hover:text-ink")}>{l}{k === "orders" && orders.length > 0 && ` (${orders.length})`}</button>
        ))}
      </nav>
      <div className="mt-8">
        {tab === "order" && ready && <OrderSheet account={account} items={items} minUnits={minUnits} />}
        {tab === "orders" && <PastOrders orders={orders} items={items} onReorder={() => setTab("order")} />}
        {tab === "details" && <Details account={account} />}
      </div>
    </div>
  );
}

function OrderSheet({ account, items, minUnits }: { account: Account; items: TradeItem[]; minUnits: number }) {
  const { lines, setQty, clear } = useTradeOrder();
  const router = useRouter();
  const toast = useToast((s) => s.push);
  const [asked, setAsked] = useState<string[]>([]);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [method, setMethod] = useState<"online" | "cod">("online");
  const [instructions, setInstructions] = useState("");
  const [addr, setAddr] = useState({ house: account.businessName.slice(0, 120), street: account.address.slice(0, 160), area: account.area, city: account.city, district: account.city, state: "Telangana", pincode: account.pincode, landmark: "" });

  // Only packs that are still priced and in stock count towards the order.
  const live = useMemo(
    () => lines.flatMap((l) => { const i = items.find((x) => x.productId === l.productId && x.sku === l.sku); return i?.price && i.stock > 0 ? [{ i, qty: Math.min(l.qty, i.stock) }] : []; }).sort((a, b) => items.indexOf(a.i) - items.indexOf(b.i)),
    [lines, items]
  );
  const units = live.reduce((n, l) => n + l.qty, 0);
  const goods = live.reduce((n, l) => n + l.qty * l.i.price!, 0);
  const body = live.map((l) => ({ productId: l.i.productId, sku: l.i.sku, qty: l.qty }));
  const key = JSON.stringify(body) + addr.pincode;

  useEffect(() => {
    setQuote(null);
    if (!live.length || !/^[1-9]\d{5}$/.test(addr.pincode)) return;
    let on = true;
    const t = setTimeout(() => {
      call<Quote>("/api/trade/quote", "POST", { items: body, pincode: addr.pincode }).then((q) => { if (on) { setQuote(q); setError(""); } }).catch((e) => on && setError(e.message));
    }, 350);
    return () => { on = false; clearTimeout(t); };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  async function place(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNote("");
    setBusy(true);
    try {
      const j = await call<Parameters<typeof openPayment>[0]>("/api/trade/orders", "POST", { items: body, address: { ...addr, name: account.fullName, mobile: account.mobile }, instructions: instructions || undefined, paymentMethod: method });
      if (j.cod) { clear(); router.push(`/account/orders/${j.orderId}`); return; }
      await openPayment(j, { note: setNote, closed: () => { setBusy(false); setNote("Payment window closed. Your order is still here, so you can try again."); }, done: (url) => { clear(); router.push(url); } });
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }
  async function ask(i: TradeItem) {
    try {
      await call("/api/trade/price-request", "POST", { name: i.name, size: i.size });
      setAsked((a) => [...a, i.productId + i.sku]);
      toast(`We'll send you a price for ${i.name}`);
    } catch (e) { toast((e as Error).message, "warn"); }
  }
  const short = minUnits > 0 && units > 0 && units < minUnits;
  const A = (k: keyof typeof addr, label: string, wide = false, more: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className={wide ? "col-span-2" : ""}>
      <label className="label" htmlFor={`ta-${k}`}>{label}</label>
      <input id={`ta-${k}`} className="field !py-2.5" required value={addr[k]} onChange={(e) => setAddr({ ...addr, [k]: e.target.value })} {...more} />
    </div>
  );

  return (
    <div className="grid gap-10 lg:grid-cols-[1.45fr_1fr] lg:gap-14">
      <div>
        <h2 className="text-[28px] font-medium">4 litre cartons</h2>
        <p className="mt-1 text-[15px] text-ink/65">Set a quantity for as many flavours as you like.{minUnits > 0 && ` The minimum order is ${minUnits} cartons.`}</p>
        <ul className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
          {items.map((i) => {
            const k = i.productId + i.sku;
            const q = lines.find((l) => l.productId === i.productId && l.sku === i.sku)?.qty ?? 0;
            return (
              <li key={k} className="grid grid-cols-[4.5rem_1fr] items-center gap-x-4 gap-y-3 py-4 sm:grid-cols-[5rem_1fr_auto]">
                <span className="relative block aspect-square overflow-hidden rounded-md">
                  <StudioTile cover pack="bulk" photo={i.image.includes("/images/packs/") ? undefined : i.image} />
                </span>
                <div className="min-w-0">
                  <p className="font-serif text-[19px] font-medium leading-tight">{i.name}</p>
                  <p className="mt-0.5 text-[13.5px] text-ink/60">{i.size}{i.range ? `, ${i.range}` : ""}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-4"><b className="text-[15px] tabular-nums">{i.price ? inr(i.price) : "Price on request"}</b><Stock i={i} /></p>
                </div>
                <div className="col-span-2 flex justify-end sm:col-span-1">
                  {i.price ? (
                    <Qty value={i.stock > 0 ? Math.min(q, i.stock) : 0} max={Math.min(i.stock, 1000)} onChange={(n) => setQty(i.productId, i.sku, n)} label={i.name} disabled={i.stock <= 0} />
                  ) : asked.includes(k) ? (
                    <span className="py-3 text-[14px] font-semibold text-leaf">Price requested</span>
                  ) : (
                    <button onClick={() => ask(i)} className="btn-ghost !py-3">Request price</button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        {!items.length && <p className="py-10 text-ink/60">No cartons are listed right now. Please call us.</p>}
      </div>

      <form onSubmit={place} className="lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-xl border border-ink/12 bg-surface p-6">
          <h2 className="text-[24px] font-medium">Your bulk order</h2>
          {!live.length ? (
            <p className="mt-3 text-[15px] leading-relaxed text-ink/60">Nothing added yet. Choose quantities from the list and your total appears here.</p>
          ) : (
            <>
              <ul className="mt-4 space-y-2 text-[14.5px]">
                {live.map((l) => <li key={l.i.sku} className="flex justify-between gap-3"><span>{l.qty} × {l.i.name}</span><span className="tabular-nums">{inr(l.qty * l.i.price!)}</span></li>)}
              </ul>
              <dl className="mt-4 space-y-2 border-t border-ink/12 pt-4 text-[14.5px]">
                <div className="flex justify-between"><dt className="opacity-65">{units} cartons</dt><dd className="tabular-nums">{inr(goods)}</dd></div>
                {quote?.delivery?.serviceable && <DeliveryBillRows o={quote} />}
                {!!quote?.tax && <div className="flex justify-between text-ink/60"><dt>GST included</dt><dd className="tabular-nums">{inr(quote.tax)}</dd></div>}
                <div className="flex items-baseline justify-between border-t border-ink/12 pt-3"><dt className="font-semibold">Total</dt><dd className="font-serif text-[28px] font-medium tabular-nums">{quote ? inr(quote.total) : "…"}</dd></div>
              </dl>
              {short && <p className="mt-3 text-[14px] font-semibold text-berry">Add {minUnits - units} more to reach the {minUnits} carton minimum.</p>}
              {quote?.delivery && !quote.delivery.serviceable && <p className="mt-3 rounded-xl bg-berry/[0.07] p-3 text-[14px] text-berry">{quote.delivery.message}</p>}

              <fieldset className="mt-6 grid grid-cols-2 gap-3 border-t border-ink/12 pt-5">
                <legend className="sr-only">Deliver to</legend>
                <p className="col-span-2 font-semibold">Deliver to</p>
                {A("house", "Shop or building", true, { maxLength: 120 })}
                {A("street", "Street address", true, { minLength: 2, maxLength: 160 })}
                {A("area", "Area", false, { minLength: 2, maxLength: 120 })}
                {A("pincode", "PIN code", false, { inputMode: "numeric", pattern: "[1-9][0-9]{5}", maxLength: 6 })}
                {A("city", "City", false, { minLength: 2, maxLength: 80 })}
                {A("district", "District", false, { minLength: 2, maxLength: 80 })}
                <div className="col-span-2">
                  <label className="label" htmlFor="ta-note">Delivery note (optional)</label>
                  <input id="ta-note" className="field !py-2.5" maxLength={400} value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Best time, unloading…" />
                </div>
              </fieldset>

              {account.allowPayOnDelivery && (
                <div className="mt-5 grid grid-cols-2 gap-2">
                  {([["online", "Pay online"], ["cod", "Pay on delivery"]] as const).map(([v, l]) => (
                    <label key={v} className={clsx("flex min-h-12 cursor-pointer items-center justify-center rounded-xl border text-[14px] font-semibold", method === v ? "border-ink bg-ink text-butter" : "border-ink/20")}>
                      <input type="radio" name="pm" className="sr-only" checked={method === v} onChange={() => setMethod(v)} /> {l}
                    </label>
                  ))}
                </div>
              )}
              <button className="btn-primary mt-5 w-full !py-4" disabled={busy || short || !quote?.delivery?.serviceable}>{busy && <Loader2 size={16} className="animate-spin" />}{method === "cod" ? "Place order" : `Pay ${quote ? inr(quote.total) : ""}`}</button>
              {method === "online" && <p className="mt-3 text-center text-[13px] text-ink/55">UPI, cards and net banking through Razorpay.</p>}
            </>
          )}
          {note && <p className="mt-4 rounded-xl bg-paper-deep p-3 text-[14px]" role="status">{note}</p>}
          {error && <p className="mt-4 rounded-xl border border-berry/20 bg-berry/[0.06] p-3 text-[14px] text-berry" role="alert">{error}</p>}
        </div>
        <WaButton text={waWholesale()} className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-ink/15 text-[14px] font-semibold hover:border-ink/45">Ask about wholesale on WhatsApp</WaButton>
      </form>
    </div>
  );
}

const PAY: Record<string, string> = { paid: "Paid", pending: "Payment not finished", failed: "Payment failed", cod_pending: "Pay on delivery", refund_initiated: "Refund started", refunded: "Refunded", partially_refunded: "Partly refunded" };

function PastOrders({ orders, items, onReorder }: { orders: Order[]; items: TradeItem[]; onReorder: () => void }) {
  const replace = useTradeOrder((s) => s.replace);
  const toast = useToast((s) => s.push);
  function reorder(o: Order) {
    const ok = o.items.filter((l) => { const i = items.find((x) => x.productId === l.product && x.sku === l.sku); return i?.price && i.stock > 0; });
    if (!ok.length) return toast("None of these flavours can be ordered right now", "warn");
    replace(ok.map((l) => ({ productId: l.product, sku: l.sku, qty: l.qty })));
    toast(ok.length < o.items.length ? "Some flavours aren't available right now. We added the rest at today's prices." : "Added to your bulk order at today's prices", ok.length < o.items.length ? "warn" : "ok");
    onReorder();
  }
  if (!orders.length) return <p className="rounded-xl border border-ink/10 bg-surface p-10 text-center text-ink/65">Your wholesale orders will be listed here.</p>;
  return (
    <ul className="grid gap-4">
      {orders.map((o) => (
        <li key={o._id} className="rounded-xl border border-ink/10 bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <Link href={`/account/orders/${o._id}`} className="text-[17px] font-bold hover:underline hover:underline-offset-4">{o.orderNo}</Link>
            <span className="font-serif text-[22px] font-medium tabular-nums">{inr(o.total)}</span>
          </div>
          <p className="mt-1 text-[14px] text-ink/60">{new Date(o.createdAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium" })}. <b className="text-ink">{o.status}</b>. {PAY[o.paymentStatus] ?? o.paymentStatus}.</p>
          <p className="mt-3 text-[14.5px] text-ink/75">{o.items.map((i) => `${i.qty} × ${i.name}`).join(", ")}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={() => reorder(o)} className="btn-primary !px-5 !py-3"><RotateCcw size={15} /> Order again</button>
            <Link href={`/account/orders/${o._id}`} className="btn-ghost !px-5 !py-3">View status</Link>
            {hasInvoice(o) && <a href={invoiceUrl(o._id)} download className="btn-ghost !px-5 !py-3"><FileText size={15} /> Download invoice</a>}
          </div>
        </li>
      ))}
    </ul>
  );
}

function Details({ account }: { account: Account }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const F = (n: keyof Account, label: string, more: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div><label className="label" htmlFor={`d-${n}`}>{label}</label><input id={`d-${n}`} name={n} className="field" required defaultValue={String(account[n] ?? "")} {...more} /></div>
  );
  return (
    <form
      className="grid max-w-3xl gap-5 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setMsg("");
        try { await call("/api/trade/details", "PUT", Object.fromEntries(new FormData(e.currentTarget))); setMsg("Your details are saved."); router.refresh(); } catch (e) { setMsg((e as Error).message); } finally { setBusy(false); }
      }}
    >
      {F("fullName", "Contact name")}{F("businessName", "Business name")}
      {F("mobile", "Mobile number", { inputMode: "numeric", pattern: "[6-9][0-9]{9}", maxLength: 10 })}
      <div><span className="label">Email (your login)</span><p className="field !bg-transparent">{account.email}</p></div>
      <div><label className="label" htmlFor="d-type">Business type</label><select id="d-type" name="businessType" className="field" defaultValue={account.businessType}>{BUSINESS_TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
      {F("gst", "GST number (optional)", { required: false, maxLength: 15 })}
      {F("area", "Area")}{F("city", "City")}{F("pincode", "PIN code", { inputMode: "numeric", pattern: "[1-9][0-9]{5}", maxLength: 6 })}
      <div className="sm:col-span-2"><label className="label" htmlFor="d-address">Business address</label><textarea id="d-address" name="address" required minLength={8} maxLength={400} rows={3} className="field" defaultValue={account.address} /></div>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2"><button className="btn-primary" disabled={busy}>{busy && <Loader2 size={16} className="animate-spin" />} Save details</button>{msg && <p className="text-[14px] font-semibold" role="status">{msg}</p>}</div>
      <p className="text-[14px] text-ink/60 sm:col-span-2">The GST number and business name appear on your next invoices. To change your password use <Link href="/forgot-password" className="underline">Forgot password</Link>.</p>
    </form>
  );
}
