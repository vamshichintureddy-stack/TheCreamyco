"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Loader2, Lock, MapPin, Phone, ShieldCheck, AlertCircle, LocateFixed, Clock, Sparkles, Navigation, Tag, ArrowRight, CreditCard, Banknote } from "lucide-react";
import { ItemThumb } from "./ItemThumb";
import clsx from "clsx";
import { useCart, useLocation, type DeliveryInfo } from "@/lib/store";
import { inr } from "@/lib/site";
import { DeliveryBillRows } from "./DeliveryBillRows";
import type { BillSource } from "@/lib/delivery-fee";

type Addr = { _id?: string; label?: string; name: string; mobile: string; house: string; street: string; area: string; city: string; district: string; state: string; pincode: string; landmark?: string; lat?: number; lng?: number };
type Delivery = DeliveryInfo;
type Quote = BillSource & { subtotal: number; discount: number; deliveryFee: number; total: number; tax: number; couponCode?: string; delivery: Delivery | null; items: { name: string; variantLabel: string; qty: number; lineTotal: number }[] };

const STEPS = ["Details", "Address", "Review", "Payment"];
const EMPTY: Addr = { name: "", mobile: "", house: "", street: "", area: "", city: "Hyderabad", district: "", state: "Telangana", pincode: "", landmark: "" };

declare global {
  interface Window { Razorpay?: new (o: Record<string, unknown>) => { open: () => void; on: (e: string, cb: (r: { error?: { description?: string; metadata?: { order_id?: string } } }) => void) => void } }
}

function loadRazorpay() {
  return new Promise<boolean>((res) => {
    if (window.Razorpay) return res(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => res(true);
    s.onerror = () => res(false);
    document.body.appendChild(s);
  });
}

export function Checkout({ user }: { user: { name: string; email: string; mobile: string } | null }) {
  const router = useRouter();
  const sp = useSearchParams();
  const { items, clear } = useCart();
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState(0);
  const [customer, setCustomer] = useState({ name: user?.name ?? "", email: user?.email ?? "", mobile: user?.mobile ?? "" });
  const loc = useLocation();
  const [addr, setAddr] = useState<Addr>({
    ...EMPTY,
    pincode: loc.pincode || "",
    lat: loc.lat,
    lng: loc.lng,
    area: loc.result?.serviceable ? loc.result.location?.area || "" : "",
    district: loc.result?.serviceable ? loc.result.location?.district || "" : "",
    city: loc.result?.serviceable ? (loc.result.location?.region === "Hyderabad" ? "Hyderabad" : loc.result.location?.district || "Hyderabad") : "Hyderabad",
  });
  const [locating, setLocating] = useState(false);
  const [saved, setSaved] = useState<Addr[]>([]);
  const [saveAddress, setSaveAddress] = useState(true);
  const [instructions, setInstructions] = useState("");
  const [optIn, setOptIn] = useState(true);
  const [coupon, setCoupon] = useState(sp.get("coupon") ?? "");
  const [applied, setApplied] = useState<string | undefined>(sp.get("coupon") ?? undefined);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [delivery, setDelivery] = useState<Delivery | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [payNote, setPayNote] = useState("");
  const [payMethod, setPayMethod] = useState<"online" | "cod">("online");

  useEffect(() => setMounted(true), []);
  // Each step starts at the top, so the new form is in view (mostly for phones).
  useEffect(() => {
    if (mounted) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (user) fetch("/api/addresses").then((r) => r.json()).then((j) => {
      setSaved(j.addresses ?? []);
      if (j.addresses?.[0]) setAddr(j.addresses[0]);
    });
  }, [user]);

  const lines = useMemo(() => items.map(({ productId, sku, qty }) => ({ productId, sku, qty })), [items]);

  async function getQuote(pincode?: string, code = applied, lat = addr.lat, lng = addr.lng) {
    const r = await fetch("/api/checkout/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: lines, pincode, couponCode: code, lat, lng }),
    });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error);
    setQuote(j);
    return j as Quote;
  }

  // Delivery validated on the server using live GPS coordinates (or PIN fallback for saved addresses).
  useEffect(() => {
    const hasCoords = typeof addr.lat === "number" && typeof addr.lng === "number";
    if (!hasCoords && addr.pincode.length !== 6) return setDelivery(null);
    fetch("/api/delivery/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pincode: addr.pincode || "", lat: addr.lat, lng: addr.lng }),
    })
      .then((r) => r.json())
      .then((r: Delivery) => {
        setDelivery(r);
        if (hasCoords) loc.setTracked(addr.lat!, addr.lng!, r);
        else loc.set(addr.pincode, r);
        if (r.serviceable && r.location) {
          setAddr((prev) => ({
            ...prev,
            pincode: prev.pincode || r.location!.pincode || "",
            area: prev.area || r.location!.area,
            district: prev.district || r.location!.district,
            city: prev.city || (r.location!.region === "Hyderabad" ? "Hyderabad" : r.location!.district),
            state: prev.state || "Telangana",
          }));
        }
      });
  }, [addr.pincode, addr.lat, addr.lng]); // eslint-disable-line react-hooks/exhaustive-deps

  function useMyLocation() {
    if (!navigator.geolocation) return setError("Your browser doesn't support location sharing.");
    setError("");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (p) => {
        const lat = +p.coords.latitude.toFixed(6), lng = +p.coords.longitude.toFixed(6);
        loc.setCoords(lat, lng);
        try {
          const r = await fetch("/api/delivery/locate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lat, lng }),
          });
          const j = await r.json();
          setAddr((a) => ({
            ...a,
            lat,
            lng,
            pincode: j.pincode || a.pincode,
            street: j.street || a.street,
            area: j.area || a.area,
            city: j.city || a.city,
            district: j.district || a.district,
            state: j.state || a.state || "Telangana",
          }));
          if (j.delivery) {
            setDelivery(j.delivery);
            if (j.pincode) loc.set(j.pincode, j.delivery);
          }
        } catch {
          setAddr((a) => ({ ...a, lat, lng }));
        } finally {
          setLocating(false);
        }
      },
      (err) => {
        setLocating(false);
        if (err.code === 1) setError("Location access was denied. Please allow location permission in your browser so our rider can locate you easily.");
        else if (err.code === 3) setError("Location timed out. Please try again or type your address.");
        else setError("Couldn't get your location. Please allow location access or type your address.");
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  }
  const closedLike = delivery && ["paused", "not_accepting"].includes(delivery.reason || "");

  const next = async () => {
    setError("");
    if (step === 0) {
      if (customer.name.trim().length < 2) return setError("Please enter your full name.");
      if (!/^[6-9]\d{9}$/.test(customer.mobile)) return setError("Enter a valid 10-digit mobile number.");
      if (!/^\S+@\S+\.\S+$/.test(customer.email)) return setError("Enter a valid email address.");
      if (!addr.name) setAddr({ ...addr, name: customer.name, mobile: customer.mobile });
      return setStep(1);
    }
    if (step === 1) {
      const hasCoords = typeof addr.lat === "number" && typeof addr.lng === "number";
      const req: (keyof Addr)[] = ["name", "mobile", "house", "street", "area", "city", "district", "state"];
      const missing = req.find((k) => !String(addr[k] ?? "").trim());
      if (missing) return setError(`Please fill in ${missing === "house" ? "house / flat number" : missing}.`);
      if (!hasCoords && !/^[1-9]\d{5}$/.test(addr.pincode || "")) {
        return setError("Please track/share your current location (latitude & longitude) to check delivery.");
      }
      if (!delivery?.serviceable) return setError(delivery?.message || "Delivery is not available for your tracked location.");
      setBusy(true);
      try {
        await getQuote(addr.pincode, applied, addr.lat, addr.lng);
        setStep(2);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setBusy(false);
      }
      return;
    }
    if (step === 2) return setStep(3);
  };

  async function applyCoupon() {
    setError("");
    try {
      await getQuote(addr.pincode, coupon.trim().toUpperCase() || undefined, addr.lat, addr.lng);
      setApplied(coupon.trim().toUpperCase() || undefined);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function pay() {
    setError("");
    setPayNote("");
    setBusy(true);
    try {
      const r = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: lines, customer, address: addr, instructions, couponCode: applied, whatsappOptIn: optIn, saveAddress: !!user && saveAddress && !addr._id, paymentMethod: payMethod }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      if (j.cod) {
        clear();
        router.push(`/orders/${j.orderId}?k=${j.accessKey}`);
        return;
      }
      if (!(await loadRazorpay())) throw new Error("Couldn't load the secure payment window. Check your connection and try again.");
      const orderUrl = `/orders/${j.orderId}?k=${j.accessKey}`;
      const rz = new window.Razorpay!({
        key: j.razorpay.key,
        amount: j.razorpay.amount,
        currency: "INR",
        order_id: j.razorpay.orderId,
        name: "THE CREAMY CO",
        image: `${window.location.origin}/brand/logo.png`,
        description: `Order ${j.orderNo}`,
        prefill: j.prefill,
        notes: { orderNo: j.orderNo },
        theme: { color: "#3B0C6B" },
        handler: async (resp: Record<string, string>) => {
          setPayNote("Confirming your payment…");
          const v = await fetch("/api/payments/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(resp) });
          clear();
          router.push(orderUrl + (v.ok ? "" : "&verify=pending"));
        },
        modal: { ondismiss: () => { setBusy(false); setPayNote("Payment window closed. Your cart is saved — you can try again."); } },
      });
      rz.on("payment.failed", (resp) => {
        setPayNote(resp.error?.description || "Payment failed. No money has been taken for this attempt — please try again.");
        fetch("/api/payments/failed", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ razorpay_order_id: j.razorpay.orderId, reason: resp.error?.description }) });
      });
      rz.open();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  if (!mounted) return null;
  if (!items.length)
    return (
      <div className="grid place-items-center py-24 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/cups/vanilla.webp" alt="" className="h-36 w-auto -rotate-6 drop-shadow-xl" />
        <p className="mt-6 font-serif text-3xl font-[440]">Your basket is empty.</p>
        <Link href="/products" className="pill-dark mt-6 !px-6 !py-3">See the menu</Link>
      </div>
    );

  const set = (k: keyof Addr) => (e: React.ChangeEvent<HTMLInputElement>) => setAddr({ ...addr, _id: undefined, [k]: k === "pincode" ? e.target.value.replace(/\D/g, "").slice(0, 6) : e.target.value });
  const sub = items.reduce((s, i) => s + i.price * i.qty, 0);
  const count = items.reduce((n, i) => n + i.qty, 0);
  const total = quote?.total ?? sub;
  const tracked = typeof addr.lat === "number" && typeof addr.lng === "number";
  const H2 = ({ n, children, note }: { n: number; children: React.ReactNode; note?: string }) => (
    <div className="flex flex-wrap items-baseline justify-between gap-2 sm:col-span-2">
      <h2 className="font-serif text-[26px] font-[460] leading-tight tracking-[-0.015em]">
        <span className="mr-2 text-toffee">{String(n).padStart(2, "0")}</span>
        {children}
      </h2>
      {note && <span className="hand text-[21px] leading-none text-toffee">{note}</span>}
    </div>
  );

  return (
    <div className="text-ink">
      <p className="eyebrow !text-toffee">Checkout</p>
      <h1 className="mt-4 text-[clamp(2.3rem,4.6vw,3.8rem)] font-[440] leading-[1.03] tracking-[-0.03em]">
        Almost there. <em className="font-[380] text-toffee" style={{ fontVariationSettings: '"SOFT" 100, "WONK" 1' }}>Nearly scooped.</em>
      </h1>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-14">
        <div>
          {/* steps */}
          <ol className="grid grid-cols-4 gap-2" aria-label="Checkout progress">
            {STEPS.map((s, i) => (
              <li key={s}>
                <button
                  type="button"
                  disabled={i >= step || busy}
                  onClick={() => { setError(""); setStep(i); }}
                  aria-current={i === step ? "step" : undefined}
                  className="group w-full text-left disabled:cursor-default"
                >
                  <span className="block h-1 overflow-hidden rounded-full bg-ink/10">
                    <motion.span className="block h-full bg-ink" initial={false} animate={{ width: i < step ? "100%" : i === step ? "50%" : "0%" }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} />
                  </span>
                  <span className={clsx("mt-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] sm:text-[12px]", i <= step ? "text-ink" : "text-ink/35")}>
                    {i < step ? <Check size={13} className="text-leaf" /> : <span className="tabular-nums">{i + 1}.</span>}
                    {s}
                  </span>
                </button>
              </li>
            ))}
          </ol>

          {/* mobile total */}
          <a href="#summary" className="mt-6 flex items-center justify-between rounded-2xl border border-ink/10 bg-surface px-4 py-3 text-[14px] lg:hidden">
            <span className="text-ink/65">{count} {count > 1 ? "items" : "item"} · see summary</span>
            <span className="font-semibold tabular-nums">{inr(total)}</span>
          </a>

          <div className="mt-8">
            <AnimatePresence mode="wait">
              <motion.div key={step} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}>
                {step === 0 && (
                  <div className="card grid gap-5 p-6 sm:grid-cols-2 md:p-8">
                    <H2 n={1} note="so we can reach you">Your details</H2>
                    {!user && (
                      <p className="-mt-1 text-[14px] text-ink/60 sm:col-span-2">
                        Have an account? <Link href="/login?next=/checkout" className="font-semibold text-ink underline decoration-ink/30 underline-offset-4">Sign in</Link> to use saved addresses and keep your invoices in one place.
                      </p>
                    )}
                    <div className="sm:col-span-2"><label className="label" htmlFor="c-name">Full name</label><input id="c-name" className="field" value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} autoComplete="name" /></div>
                    <div><label className="label" htmlFor="c-mobile">Mobile number</label><input id="c-mobile" className="field" inputMode="numeric" value={customer.mobile} onChange={(e) => setCustomer({ ...customer, mobile: e.target.value.replace(/\D/g, "").slice(0, 10) })} autoComplete="tel-national" placeholder="10 digits" /></div>
                    <div><label className="label" htmlFor="c-email">Email <span className="normal-case tracking-normal text-ink/40">(for your invoice)</span></label><input id="c-email" type="email" className="field" value={customer.email} onChange={(e) => setCustomer({ ...customer, email: e.target.value })} autoComplete="email" /></div>
                    <label className="flex cursor-pointer items-center gap-3 text-[14px] text-ink/75 sm:col-span-2"><input type="checkbox" checked={optIn} onChange={(e) => setOptIn(e.target.checked)} className="size-4 accent-[#3b0c6b]" /> Send me order updates on WhatsApp</label>
                  </div>
                )}
                {step === 1 && (
                  <div className="card grid gap-5 p-6 sm:grid-cols-2 md:p-8">
                    <H2 n={2} note="where should it go?">Delivery address</H2>

                    <div className="rounded-2xl border border-dashed border-ink/25 bg-butter/60 p-4 sm:col-span-2">
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-toffee"><MapPin size={13} /> Your location</p>
                          <p className="mt-1 text-[13.5px] leading-relaxed text-ink/70">
                            {tracked
                              ? `Location shared (${addr.lat}, ${addr.lng}). We use it to confirm delivery and guide the rider.`
                              : "Share your location so we can confirm we deliver to you, work out the distance from our Bahadurpally hub and fill in your area."}
                          </p>
                        </div>
                        <button type="button" onClick={useMyLocation} className="pill-dark shrink-0 !py-2.5 !text-[12.5px]" disabled={locating}>
                          {locating ? <Loader2 size={14} className="animate-spin" /> : <LocateFixed size={14} />}
                          {tracked ? "Refresh location" : "Use my location"}
                        </button>
                      </div>
                      {tracked && (
                        <a href={`https://www.google.com/maps?q=${addr.lat},${addr.lng}`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-[12px] font-semibold underline decoration-ink/30 underline-offset-4">
                          Check it on Google Maps
                        </a>
                      )}
                    </div>

                    {saved.length > 0 && (
                      <div className="flex flex-wrap gap-2 sm:col-span-2">
                        {saved.map((a) => (
                          <button key={a._id} type="button" onClick={() => setAddr(a)} className={clsx("rounded-2xl border px-4 py-3 text-left text-[12px] transition", addr._id === a._id ? "border-ink bg-ink text-butter" : "border-ink/15 bg-card/60 hover:border-ink/40")}>
                            <b className="block text-[14px]">{a.label}</b>{a.area}{a.pincode ? `, ${a.pincode}` : ""}
                          </button>
                        ))}
                        <button type="button" onClick={() => setAddr({ ...EMPTY, name: customer.name, mobile: customer.mobile, lat: loc.lat, lng: loc.lng })} className="rounded-2xl border border-dashed border-ink/30 px-4 py-3 text-[12px] font-semibold">+ New address</button>
                      </div>
                    )}
                    {delivery && (
                      <div className="sm:col-span-2">
                        <span className={clsx("flex items-start gap-2 text-[14px] font-semibold", delivery.serviceable ? "text-leaf" : "text-berry")}>
                          {delivery.serviceable ? <Check size={16} className="mt-0.5 shrink-0" /> : closedLike ? <Clock size={16} className="mt-0.5 shrink-0" /> : <AlertCircle size={16} className="mt-0.5 shrink-0" />}
                          <span>
                            {delivery.serviceable
                              ? `We deliver here · ${delivery.zone?.etaLabel} · ${delivery.location ? `${delivery.location.distanceKm} km from ${delivery.location.originHub || "Bahadurpally"}` : delivery.zone?.name}`
                              : closedLike
                                ? "Deliveries are paused right now"
                                : delivery.reason === "invalid"
                                  ? "Share your location to check delivery"
                                  : "We can't deliver outside Telangana yet"}
                          </span>
                        </span>
                      </div>
                    )}
                    {delivery?.serviceable && delivery.location && (
                      <div className="rounded-2xl bg-mint/70 p-4 text-[12.5px] text-leaf-dark sm:col-span-2">
                        <p className="flex items-center gap-1.5 font-semibold">
                          <Navigation size={13} />
                          From {delivery.location.originHub || "Bahadurpally"} to {delivery.location.area}, {delivery.location.district} · {delivery.location.distanceKm} km · {delivery.location.etaLabel}
                        </p>
                        {delivery.location.aiSummary && (
                          <p className="mt-1 flex items-start gap-1.5 text-leaf-dark/85">
                            <Sparkles size={13} className="mt-0.5 shrink-0" />
                            <span>{delivery.location.aiSummary}</span>
                          </p>
                        )}
                        {delivery.location.outsideHours && delivery.location.hoursNote && <p className="mt-1 text-toffee">{delivery.location.hoursNote}</p>}
                      </div>
                    )}
                    {delivery && !delivery.serviceable && (
                      <div className="rounded-2xl bg-paper-deep p-5 text-[14px] text-toffee sm:col-span-2" role="alert">
                        <p>{delivery.message}</p>
                        {delivery.contacts && <p className="mt-2 flex flex-wrap gap-4 font-semibold">{delivery.contacts.map((c) => <a key={c} href={`tel:+91${c}`} className="flex items-center gap-1"><Phone size={14} /> {c}</a>)}</p>}
                      </div>
                    )}
                    <div><label className="label" htmlFor="a-name">Recipient name</label><input id="a-name" className="field" value={addr.name} onChange={set("name")} /></div>
                    <div><label className="label" htmlFor="a-mobile">Recipient mobile</label><input id="a-mobile" className="field" inputMode="numeric" value={addr.mobile} onChange={set("mobile")} /></div>
                    <div><label className="label" htmlFor="a-house">House / flat no.</label><input id="a-house" className="field" value={addr.house} onChange={set("house")} /></div>
                    <div><label className="label" htmlFor="a-street">Street</label><input id="a-street" className="field" value={addr.street} onChange={set("street")} /></div>
                    <div><label className="label" htmlFor="a-area">Area</label><input id="a-area" className="field" value={addr.area} onChange={set("area")} /></div>
                    <div><label className="label" htmlFor="a-city">City</label><input id="a-city" className="field" value={addr.city} onChange={set("city")} /></div>
                    <div><label className="label" htmlFor="a-district">District</label><input id="a-district" className="field" value={addr.district} onChange={set("district")} /></div>
                    <div><label className="label" htmlFor="a-state">State</label><input id="a-state" className="field" value={addr.state} onChange={set("state")} /></div>
                    <div><label className="label" htmlFor="a-landmark">Landmark <span className="normal-case tracking-normal text-ink/40">(optional)</span></label><input id="a-landmark" className="field" value={addr.landmark ?? ""} onChange={set("landmark")} /></div>
                    <div><label className="label" htmlFor="a-pin">PIN code <span className="normal-case tracking-normal text-ink/40">(auto-filled)</span></label><input id="a-pin" className="field" inputMode="numeric" value={addr.pincode} onChange={set("pincode")} autoComplete="postal-code" placeholder="From your location" /></div>
                    <div className="sm:col-span-2"><label className="label" htmlFor="a-instr">Note for the rider <span className="normal-case tracking-normal text-ink/40">(optional)</span></label><textarea id="a-instr" className="field" rows={2} value={instructions} onChange={(e) => setInstructions(e.target.value)} maxLength={400} placeholder="Gate code, floor, best time to call…" /></div>
                    {user && !addr._id && <label className="flex cursor-pointer items-center gap-3 text-[14px] text-ink/75 sm:col-span-2"><input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} className="size-4 accent-[#3b0c6b]" /> Save this address to my account</label>}
                  </div>
                )}
                {step === 2 && quote && (
                  <div className="card space-y-6 p-6 md:p-8">
                    <H2 n={3} note="one last look">Review your order</H2>
                    <div className="grid gap-3 text-[14px] sm:grid-cols-2">
                      <div className="rounded-2xl border border-ink/10 bg-card/60 p-4">
                        <p className="label">Delivering to</p>
                        <p className="flex gap-2 leading-relaxed"><MapPin size={15} className="mt-1 shrink-0 text-toffee" /><span><b>{addr.name}</b>, {addr.house}, {addr.street}, {addr.area}, {addr.city}, {addr.district}{addr.pincode ? ` – ${addr.pincode}` : ""}</span></p>
                        <button type="button" onClick={() => setStep(1)} className="mt-2 text-[12px] font-semibold underline decoration-ink/30 underline-offset-4">Change</button>
                      </div>
                      <div className="rounded-2xl border border-ink/10 bg-card/60 p-4">
                        <p className="label">Expected</p>
                        <p className="font-serif text-[24px] font-[460] leading-tight">{quote.delivery?.zone?.etaLabel}</p>
                        {quote.delivery?.location && <p className="mt-1 text-[12.5px] text-ink/60">{quote.delivery.location.distanceKm} km from our {quote.delivery.location.originHub || "Bahadurpally"} store</p>}
                        <p className="mt-1 text-[12px] text-ink/45">Depends on order acceptance, stock and opening hours.</p>
                      </div>
                    </div>
                    <ul className="divide-y divide-ink/10 border-y border-ink/10">
                      {items.map((i) => (
                        <li key={i.productId + i.sku} className="flex items-center gap-4 py-3.5">
                          <ItemThumb slug={i.slug} name={i.name} variantLabel={i.variantLabel} accent={i.accent} image={i.image} className="size-14" />
                          <span className="min-w-0 flex-1">
                            <span className="block font-serif text-[18px] font-[460] leading-tight">{i.name}</span>
                            <span className="text-[13px] text-ink/55">{i.variantLabel} × {i.qty}</span>
                          </span>
                          <span className="font-semibold tabular-nums">{inr(i.price * i.qty)}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" />
                        <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Discount code" className="field !py-2.5 !pl-10 uppercase placeholder:normal-case" aria-label="Discount code" />
                      </div>
                      <button type="button" onClick={applyCoupon} className="rounded-xl border border-ink/20 px-5 text-[13px] font-semibold transition hover:bg-ink hover:text-butter">Apply</button>
                    </div>
                  </div>
                )}
                {step === 3 && (
                  <div className="card overflow-hidden">
                    <div className="tone-fixed bg-ink p-6 text-butter md:p-8">
                      <p className="eyebrow !text-[#e3c79f]">04 · Payment</p>
                      <p className="mt-3 font-serif text-[clamp(2rem,4vw,2.8rem)] font-[440] leading-none tabular-nums">{inr(total)}</p>
                      <p className="mt-2 text-[14px] text-butter/65">for {count} {count > 1 ? "items" : "item"}, delivered to {addr.area || addr.city}</p>
                    </div>
                    <div className="p-6 md:p-8">
                      <p className="label">How would you like to pay?</p>
                      <div role="radiogroup" aria-label="Payment method" className="mt-2 grid gap-3 sm:grid-cols-2">
                        {([
                          { v: "online", title: "Pay online", sub: "UPI, cards, net banking or wallets", Icon: CreditCard },
                          { v: "cod", title: "Cash on delivery", sub: "Pay in cash when your order arrives", Icon: Banknote },
                        ] as const).map(({ v, title, sub, Icon }) => (
                          <button
                            key={v}
                            type="button"
                            role="radio"
                            aria-checked={payMethod === v}
                            onClick={() => { setPayMethod(v); setPayNote(""); }}
                            className={clsx("relative flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition", payMethod === v ? "border-ink bg-butter/60" : "border-ink/10 hover:border-ink/30")}
                          >
                            <span className={clsx("grid size-10 shrink-0 place-items-center rounded-xl", payMethod === v ? "bg-ink text-butter" : "bg-ink/5")}><Icon size={18} /></span>
                            <span>
                              <span className="block text-[15px] font-semibold">{title}</span>
                              <span className="block text-[12.5px] text-ink/55">{sub}</span>
                            </span>
                            {payMethod === v && <Check size={16} className="absolute right-3 top-3 text-leaf" />}
                          </button>
                        ))}
                      </div>
                      <p className="mt-4 text-[14px] leading-relaxed text-ink/65">
                        {payMethod === "online"
                          ? "Payment happens in Razorpay’s secure window. Your order is confirmed once we’ve verified the payment, and your invoice is ready straight after."
                          : `Your order is confirmed right away. Please keep ${inr(total)} ready in cash for the delivery person. Your invoice is ready once it's delivered.`}
                      </p>
                      <button onClick={pay} disabled={busy} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-ink py-4 text-[16px] font-semibold text-butter transition hover:bg-black disabled:opacity-60">
                        {busy ? <Loader2 size={18} className="animate-spin" /> : payMethod === "online" ? <Lock size={16} /> : <Banknote size={17} />}
                        {payMethod === "online" ? `Pay ${inr(total)} securely` : `Place order · pay ${inr(total)} on delivery`}
                      </button>
                      {payNote && <p className="mt-4 rounded-2xl border border-dashed border-ink/25 bg-butter/70 p-4 text-[14px] text-toffee" role="status">{payNote}</p>}
                      <p className="mt-4 flex items-center gap-2 text-[12px] text-ink/50"><ShieldCheck size={14} /> We never see or store your card or UPI details.</p>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
            {error && <p className="mt-4 rounded-2xl border border-berry/20 bg-[#f3deda] p-4 text-[14px] text-berry" role="alert">{error}</p>}
            <div className="mt-6 flex items-center justify-between">
              {step > 0 ? (
                <button onClick={() => { setError(""); setStep(step - 1); }} className="text-[14px] font-semibold underline decoration-ink/25 underline-offset-[6px] hover:decoration-ink">← Back</button>
              ) : (
                <Link href="/cart" className="text-[14px] font-semibold underline decoration-ink/25 underline-offset-[6px] hover:decoration-ink">← Back to basket</Link>
              )}
              {step < 3 && (
                <button onClick={next} disabled={busy || (step === 1 && delivery?.serviceable === false)} className="inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-[14px] font-semibold text-butter transition hover:bg-black disabled:opacity-50">
                  {busy && <Loader2 size={16} className="animate-spin" />} {step === 2 ? "Go to payment" : "Continue"} <ArrowRight size={15} />
                </button>
              )}
            </div>
          </div>
        </div>

        <aside id="summary" className="scroll-mt-28 lg:sticky lg:top-28 lg:self-start">
          <div className="receipt-edge rounded-t-[22px] border border-b-0 border-ink/10 bg-surface p-6 shadow-[0_18px_40px_-26px_rgba(42,30,23,0.35)] sm:p-7">
            <div className="flex items-baseline justify-between">
              <h2 className="font-serif text-[24px] font-[460]">Order summary</h2>
              <span className="hand text-[20px] text-toffee">{count} {count > 1 ? "treats" : "treat"}</span>
            </div>
            <ul className="mt-5 space-y-4">
              {items.map((i) => (
                <li key={i.productId + i.sku} className="flex items-center gap-3.5">
                  <span className="relative">
                    <ItemThumb slug={i.slug} name={i.name} variantLabel={i.variantLabel} accent={i.accent} image={i.image} className="size-14" />
                    <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-ink text-[10px] font-bold text-butter">{i.qty}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14.5px] font-semibold">{i.name}</span>
                    <span className="text-[12.5px] text-ink/55">{i.variantLabel}</span>
                  </span>
                  <span className="text-[14px] tabular-nums">{inr(i.price * i.qty)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-6 space-y-2.5 border-t border-dashed border-ink/25 pt-5 text-[14.5px]">
              <div className="flex justify-between"><dt className="text-ink/65">Subtotal</dt><dd className="tabular-nums">{inr(quote?.subtotal ?? sub)}</dd></div>
              {!!quote?.discount && <div className="flex justify-between text-leaf"><dt>Discount {quote.couponCode && `(${quote.couponCode})`}</dt><dd className="tabular-nums">− {inr(quote.discount)}</dd></div>}
              {quote?.delivery?.serviceable ? <DeliveryBillRows o={quote} /> : <div className="flex justify-between"><dt className="text-ink/65">Delivery</dt><dd><span className="text-ink/45">After address</span></dd></div>}
              {!!quote?.tax && <div className="flex justify-between text-[12.5px] text-ink/50"><dt>GST included in item prices</dt><dd className="tabular-nums">{inr(quote.tax)}</dd></div>}
              <div className="flex items-baseline justify-between border-t border-dashed border-ink/25 pt-4">
                <dt className="font-semibold">Total</dt>
                <dd className="font-serif text-[30px] font-[460] tabular-nums">{inr(total)}</dd>
              </div>
            </dl>
            <p className="mt-5 flex items-center gap-2 text-[12px] text-ink/55"><ShieldCheck size={14} className="text-toffee" /> Pay online with Razorpay, or in cash on delivery.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
