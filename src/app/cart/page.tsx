"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Plus, Tag, Loader2, ArrowRight, ShieldCheck, Snowflake } from "lucide-react";
import clsx from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import { useCart, useLocation } from "@/lib/store";
import { inr } from "@/lib/site";
import { PincodeCheck } from "@/components/shop/PincodeCheck";
import { ItemThumb } from "@/components/shop/ItemThumb";
import { QtyStepper, FreeDeliveryBar, Suggestions } from "@/components/shop/CartBits";
import { DeliveryBillRows } from "@/components/shop/DeliveryBillRows";
import type { BillSource } from "@/lib/delivery-fee";

type Quote = BillSource & { subtotal: number; discount: number; deliveryFee: number; total: number; couponCode?: string; minOrderWarning?: string; delivery?: { serviceable: boolean } | null };


export default function CartPage() {
  const { items, setQty, remove } = useCart();
  const [mounted, setMounted] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState<string | undefined>();
  const loc = useLocation();
  const [pin, setPin] = useState<string | undefined>(loc.result?.serviceable ? loc.pincode : undefined);
  const blocked = !!loc.result && !loc.result.serviceable;
  const hasLocation = (typeof loc.lat === "number" && typeof loc.lng === "number") || !!pin;
  const [quote, setQuote] = useState<Quote | null>(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!items.length) return setQuote(null);
    setLoading(true);
    const ctrl = new AbortController();
    fetch("/api/checkout/quote", {
      method: "POST",
      signal: ctrl.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map(({ productId, sku, qty }) => ({ productId, sku, qty })),
        pincode: pin || loc.pincode || undefined,
        lat: loc.lat,
        lng: loc.lng,
        couponCode: applied,
      }),
    })
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) {
          setErr(j.error);
          if (applied && /code/i.test(j.error)) setApplied(undefined);
          return;
        }
        setErr("");
        setQuote(j);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
    return () => ctrl.abort();
  }, [items, pin, loc.lat, loc.lng, loc.pincode, applied]);

  if (!mounted) return <div className="min-h-screen bg-butter" />;
  const count = items.reduce((n, i) => n + i.qty, 0);
  const sub = items.reduce((s, i) => s + i.price * i.qty, 0);

  const deliveryLabel = blocked
    ? "Not available"
    : hasLocation && quote?.delivery?.serviceable
      ? quote.deliveryFee ? inr(quote.deliveryFee) : "Free"
      : null;
  const total = quote?.total ?? sub;
  const checkoutHref = `/checkout${applied ? `?coupon=${applied}` : ""}`;

  return (
    <section className="min-h-screen bg-butter pb-32 pt-28 text-ink md:pt-32 lg:pb-24">
      <div className="container-x max-w-[1180px]">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-serif text-[clamp(2rem,4vw,3rem)] font-[440] leading-none tracking-[-0.025em]">Your cart</h1>
            <p className="mt-2 text-[14px] text-ink/55">{items.length ? `${count} item${count > 1 ? "s" : ""} · kept frozen all the way to your door` : "Nothing added yet"}</p>
          </div>
          {items.length > 0 && (
            <Link href="/products" className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-toffee hover:text-ink"><Plus size={15} /> Add more flavours</Link>
          )}
        </div>

        {!items.length ? (
          <div className="mx-auto mt-14 max-w-lg rounded-[28px] border border-ink/10 bg-surface p-10 text-center">
            <div className="flex justify-center -space-x-5">
              {["vanilla", "kala-jamun", "pista"].map((c, n) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={c} src={`/images/cups/${c}.webp`} alt="" className={`h-28 w-auto drop-shadow-xl ${["-rotate-6", "z-10 h-32", "rotate-6"][n]}`} />
              ))}
            </div>
            <p className="mt-6 font-serif text-2xl font-[440]">Your cart is empty</p>
            <p className="mx-auto mt-2 max-w-sm text-[15px] leading-relaxed text-ink/60">Every flavour comes in a 100 ml cup, a 1 L family tub and a 4 L party tub.</p>
            <Link href="/products" className="btn-primary mt-7">Browse flavours <ArrowRight size={15} /></Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px] lg:gap-8">
            {/* ---------- left: delivery, items, add-ons ---------- */}
            <div className="min-w-0 space-y-5">
              <div className="rounded-[22px] border border-ink/10 bg-card p-4 sm:p-5">
                <PincodeCheck compact onResult={(p, r) => setPin(r.serviceable ? p : undefined)} />
              </div>
              <FreeDeliveryBar subtotal={sub} />

              <div className="rounded-[22px] border border-ink/10 bg-card">
                <div className="flex items-center justify-between border-b border-ink/8 px-5 py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] text-ink/45">
                  <span>Items</span><span>Amount</span>
                </div>
                <ul className="divide-y divide-ink/8 px-5">
                  <AnimatePresence initial={false}>
                    {items.map((i) => (
                      <motion.li layout key={i.productId + i.sku} exit={{ opacity: 0, height: 0 }} className="flex items-center gap-4 py-4">
                        <Link href={`/products/${i.slug}`} aria-label={i.name} className="shrink-0">
                          <ItemThumb slug={i.slug} name={i.name} variantLabel={i.variantLabel} accent={i.accent} image={i.image} className="size-16 !rounded-xl sm:size-[72px]" />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <Link href={`/products/${i.slug}`} className="block truncate text-[16px] font-semibold hover:text-toffee">{i.name}</Link>
                          <p className="text-[13px] text-ink/55">{i.variantLabel} · {inr(i.price)} each</p>
                          <div className="mt-2 sm:hidden">
                            <QtyStepper size="sm" qty={i.qty} max={i.maxStock} name={i.name} onChange={(n) => setQty(i.sku, i.productId, n)} onRemove={() => remove(i.sku, i.productId)} />
                          </div>
                        </div>
                        <div className="hidden sm:block">
                          <QtyStepper qty={i.qty} max={i.maxStock} name={i.name} onChange={(n) => setQty(i.sku, i.productId, n)} onRemove={() => remove(i.sku, i.productId)} />
                        </div>
                        <p className="w-20 shrink-0 text-right text-[15.5px] font-semibold tabular-nums">{inr(i.price * i.qty)}</p>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              </div>

              <Suggestions title="Complete your treat" className="rounded-[22px] border border-ink/10 bg-card p-5" />
            </div>

            {/* ---------- right: bill ---------- */}
            <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
              <div className="rounded-[22px] border border-ink/10 bg-card p-5">
                {applied && quote?.couponCode ? (
                  <div className="flex items-center justify-between gap-3">
                    <p className="flex items-center gap-2 text-[14px]"><Tag size={16} className="text-leaf" /> <b>{quote.couponCode}</b> applied</p>
                    <button onClick={() => { setApplied(undefined); setCoupon(""); }} className="text-[13px] font-semibold text-berry">Remove</button>
                  </div>
                ) : (
                  <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); setApplied(coupon.trim().toUpperCase() || undefined); }}>
                    <div className="relative flex-1">
                      <Tag size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" />
                      <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Coupon code" className="field !rounded-full !py-2.5 !pl-10 uppercase placeholder:normal-case" aria-label="Coupon code" />
                    </div>
                    <button className="rounded-full border border-toffee/40 px-5 text-[13px] font-bold text-toffee transition hover:bg-toffee hover:text-white">Apply</button>
                  </form>
                )}
                {err && <p className="mt-2 text-[13px] text-berry" role="alert">{err}</p>}
              </div>

              <div className="rounded-[22px] border border-ink/10 bg-card p-5">
                <h2 className="font-sans text-[15px] font-bold">Bill details</h2>
                <dl className="mt-4 space-y-2.5 text-[14px]">
                  <div className="flex justify-between"><dt className="text-ink/65">Item total</dt><dd className="tabular-nums">{inr(quote?.subtotal ?? sub)}</dd></div>
                  {!!quote?.discount && <div className="flex justify-between text-leaf"><dt>Coupon discount</dt><dd className="tabular-nums">− {inr(quote.discount)}</dd></div>}
                  {!blocked && hasLocation && quote?.delivery?.serviceable ? (
                    <DeliveryBillRows o={quote} />
                  ) : (
                    <div className="flex justify-between"><dt className="text-ink/65">Delivery fee</dt><dd className={clsx(deliveryLabel === "Free" && "font-semibold text-leaf")}>{deliveryLabel ?? <span className="text-ink/45">Add your PIN code</span>}</dd></div>
                  )}
                  <div className="flex items-baseline justify-between border-t border-ink/10 pt-3.5">
                    <dt className="font-bold">To pay</dt>
                    <dd className="flex items-center gap-2 text-[20px] font-bold tabular-nums">{loading && <Loader2 size={14} className="animate-spin text-ink/40" />}{inr(total)}</dd>
                  </div>
                </dl>
                {!!quote?.discount && <p className="mt-3 rounded-xl bg-leaf/10 px-3 py-2 text-center text-[13px] font-semibold text-leaf">You save {inr(quote.discount)} on this order</p>}
                {quote?.minOrderWarning && <p className="mt-3 rounded-xl bg-gold/20 p-3 text-[13px]">{quote.minOrderWarning}</p>}
                {blocked ? (
                  <p className="mt-4 rounded-xl bg-berry/[0.07] p-3.5 text-[13px] text-berry">{loc.result?.message || "We can't deliver to this location yet."} Change the delivery location to continue.</p>
                ) : (
                  <Link href={checkoutHref} className="mt-5 hidden w-full items-center justify-center gap-2 rounded-full bg-ink py-4 text-[15px] font-semibold text-butter transition hover:bg-black lg:flex">
                    Proceed to checkout <ArrowRight size={16} />
                  </Link>
                )}
              </div>

              <ul className="grid grid-cols-2 gap-2 text-center text-[11.5px] text-ink/55">
                <li className="rounded-2xl border border-ink/8 px-2 py-3"><ShieldCheck size={17} className="mx-auto mb-1 text-toffee" />Secure Razorpay payment</li>
                <li className="rounded-2xl border border-ink/8 px-2 py-3"><Snowflake size={17} className="mx-auto mb-1 text-toffee" />Cold-chain delivery</li>
              </ul>
            </aside>
          </div>
        )}
      </div>

      {/* sticky pay bar on phones and tablets */}
      {items.length > 0 && !blocked && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-butter/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
          <Link href={checkoutHref} className="flex items-center justify-between rounded-2xl bg-ink px-5 py-3.5 text-butter">
            <span className="leading-tight"><span className="block text-[16px] font-bold tabular-nums">{inr(total)}</span><span className="text-[11px] tracking-wider opacity-70">TO PAY</span></span>
            <span className="inline-flex items-center gap-2 text-[15px] font-semibold">Checkout <ArrowRight size={16} /></span>
          </Link>
        </div>
      )}
    </section>
  );
}
