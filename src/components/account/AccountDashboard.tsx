"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Package, MapPin, User, Heart, LogOut, RotateCcw, Trash2, Pencil, CheckCircle2, AlertCircle, Loader2, Plus, FileText, ChevronRight, Mail, Phone, KeyRound, ShieldCheck, Home, Briefcase } from "lucide-react";
import clsx from "clsx";
import { inr } from "@/lib/site";
import { useCart, useToast, useWishlist } from "@/lib/store";
import { ItemThumb } from "@/components/shop/ItemThumb";
import type { SessionUser } from "@/lib/auth";
import type { ProductDTO } from "@/lib/types";

type Order = { _id: string; orderNo: string; status: string; paymentStatus: string; total: number; createdAt: string; items: { product: string; name: string; sku: string; variantLabel: string; qty: number }[] };
type Addr = { _id?: string; label?: string; name: string; mobile: string; house: string; street: string; area: string; city: string; district: string; state: string; pincode: string; landmark?: string };
const BLANK: Addr = { label: "Home", name: "", mobile: "", house: "", street: "", area: "", city: "Hyderabad", district: "", state: "Telangana", pincode: "", landmark: "" };

export function AccountDashboard({ user, orders, addresses }: { user: SessionUser; orders: Order[]; addresses: Addr[] }) {
  const [tab, setTab] = useState<"orders" | "addresses" | "profile">("orders");
  const router = useRouter();
  const TABS = [
    { k: "orders", l: "Orders", i: Package },
    { k: "addresses", l: "Addresses", i: MapPin },
    { k: "profile", l: "Profile", i: User },
  ] as const;
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }
  const wish = useWishlist((s) => s.ids.length);
  const initials = user.name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const counts = { orders: orders.length, addresses: addresses.length };
  const since = orders.length ? new Date(orders[orders.length - 1].createdAt).getFullYear() : null;
  return (
    <div>
      {/* ---------- header card ---------- */}
      <header className="tone-fixed relative isolate overflow-hidden rounded-[32px] bg-violet-deep p-6 text-[#fbf7ef] shadow-[0_40px_80px_-40px_rgba(42,8,80,0.7)] sm:p-10">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(90%_120%_at_0%_0%,#4a1585_0%,var(--color-violet)_45%,var(--color-violet-deep)_100%)]" />
        <div aria-hidden className="absolute -right-24 -top-24 -z-10 size-[360px] rounded-full bg-gold/20 blur-[100px]" />
        <div aria-hidden className="absolute inset-0 -z-10 opacity-[0.16] [background-image:radial-gradient(rgba(216,185,138,0.6)_1px,transparent_1.2px)] [background-size:24px_24px] [mask-image:linear-gradient(90deg,transparent_30%,#000)]" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/packs/tub-1l.webp" alt="" aria-hidden className="pointer-events-none absolute -bottom-6 right-6 hidden w-40 rotate-6 opacity-95 drop-shadow-[0_24px_30px_rgba(0,0,0,0.45)] md:block lg:w-48" />

        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <span className="grid size-20 shrink-0 place-items-center rounded-full bg-gradient-to-br from-gold-light to-gold font-serif text-[30px] font-[500] text-violet-deep ring-4 ring-white/10">{initials || "?"}</span>
          <div className="min-w-0 md:pr-52">
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-gold">My account</p>
            <h1 className="mt-1.5 font-serif text-[clamp(2rem,4vw,3rem)] font-[420] leading-[1.02] tracking-[-0.025em]">
              Hello, <em className="font-[380] text-gold" style={{ fontVariationSettings: '"SOFT" 100, "WONK" 1' }}>{user.name.split(" ")[0]}.</em>
            </h1>
            <p className="mt-2 truncate text-[14px] text-[#fbf7ef]/65">{user.email}{since ? ` · ordering since ${since}` : ""}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-[12px] font-semibold">
              <Chip ok={user.emailVerified}>Email {user.emailVerified ? "verified" : "not verified"}</Chip>
              <Chip ok={user.mobileVerified}>Mobile {user.mobileVerified ? "verified" : "not verified"}</Chip>
            </div>
          </div>
        </div>

        <dl className="mt-8 grid grid-cols-3 gap-3 border-t border-white/10 pt-6 md:max-w-xl">
          {[
            { k: "Orders", v: counts.orders, go: () => setTab("orders") },
            { k: "Addresses", v: counts.addresses, go: () => setTab("addresses") },
            { k: "Wishlist", v: wish, href: "/wishlist" },
          ].map((x) => {
            const inner = (
              <>
                <dd className="font-serif text-[clamp(1.6rem,3vw,2.2rem)] leading-none">{x.v}</dd>
                <dt className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#fbf7ef]/55 sm:text-[11px] sm:tracking-[0.2em]">{x.k}</dt>
              </>
            );
            return x.href ? (
              <Link key={x.k} href={x.href} className="rounded-2xl bg-white/[0.06] px-3 py-3.5 transition sm:px-4 hover:bg-white/[0.12]">{inner}</Link>
            ) : (
              <button key={x.k} onClick={x.go} className="rounded-2xl bg-white/[0.06] px-3 py-3.5 text-left transition sm:px-4 hover:bg-white/[0.12]">{inner}</button>
            );
          })}
        </dl>
      </header>

      {/* ---------- tab bar ---------- */}
      <div className="mt-8">
        <nav className="flex items-center gap-2 overflow-x-auto rounded-full border border-ink/10 bg-surface p-1.5 shadow-[0_10px_30px_-20px_rgba(36,18,61,0.5)] [scrollbar-width:none] sm:inline-flex" role="tablist">
          {TABS.map((t) => (
            <button key={t.k} role="tab" aria-selected={tab === t.k} onClick={(e) => { setTab(t.k); e.currentTarget.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); }} className={clsx("flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-[13.5px] font-semibold transition", tab === t.k ? "bg-ink text-butter shadow-[0_8px_18px_-10px_rgba(36,18,61,0.8)]" : "text-ink/60 hover:bg-ink/5 hover:text-ink")}>
              <t.i size={16} /> {t.l}
              {t.k !== "profile" && <span className={clsx("rounded-full px-1.5 text-[11px]", tab === t.k ? "bg-white/15" : "bg-ink/8 text-ink/50")}>{counts[t.k]}</span>}
            </button>
          ))}
          <Link href="/wishlist" className="flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-[13.5px] font-semibold text-ink/60 transition hover:bg-ink/5 hover:text-ink"><Heart size={16} /> Wishlist</Link>
          <span aria-hidden className="mx-1 h-6 w-px shrink-0 bg-ink/10" />
          <button onClick={logout} className="flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-[13.5px] font-semibold text-berry transition hover:bg-berry/10"><LogOut size={16} /> Sign out</button>
        </nav>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} className="mt-8" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          {tab === "orders" && <Orders orders={orders} />}
          {tab === "addresses" && <Addresses initial={addresses} />}
          {tab === "profile" && <Profile user={user} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Chip({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <span className={clsx("inline-flex items-center gap-1.5 rounded-full px-3 py-1", ok ? "bg-emerald-400/15 text-emerald-200" : "bg-gold/15 text-gold")}>
      {ok ? <CheckCircle2 size={13} /> : <AlertCircle size={13} />} {children}
    </span>
  );
}

const STATUS_TONE: Record<string, string> = {
  Delivered: "bg-leaf/10 text-leaf ring-leaf/20",
  Cancelled: "bg-berry/10 text-berry ring-berry/20",
  "Payment Failed": "bg-berry/10 text-berry ring-berry/20",
  Refunded: "bg-ink/5 text-ink/60 ring-ink/10",
  "Refund Initiated": "bg-ink/5 text-ink/60 ring-ink/10",
  "Out for Delivery": "bg-gold/20 text-gold-dark ring-gold/40",
};

function SectionHead({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="font-serif text-[clamp(1.6rem,2.6vw,2.1rem)] font-[440] leading-tight tracking-[-0.02em]">{title}</h2>
        {sub && <p className="mt-1 text-[14px] text-ink/55">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

function Orders({ orders }: { orders: Order[] }) {
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);
  const toast = useToast((s) => s.push);
  async function reorder(o: Order) {
    const ids = [...new Set(o.items.map((i) => String(i.product)))];
    const { products = [] } = await fetch("/api/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids }) }).then((r) => r.json());
    let added = 0;
    for (const it of o.items) {
      const p = (products as ProductDTO[]).find((x) => x._id === String(it.product));
      const v = p?.variants.find((x) => x.sku === it.sku && x.stock > 0);
      if (p && v && !p.isPlaceholder) {
        add({ productId: p._id, sku: v.sku, qty: Math.min(it.qty, v.stock), name: p.name, variantLabel: v.label, price: v.price, image: p.images?.[0], accent: p.accent, slug: p.slug, maxStock: v.stock });
        added++;
      }
    }
    toast(added ? `${added} item(s) added at today's prices` : "These items aren't available right now", added ? "ok" : "warn");
    if (added) setOpen(true);
  }
  if (!orders.length)
    return (
      <div className="relative overflow-hidden rounded-[28px] border border-ink/10 bg-surface px-6 py-14 text-center">
        <div className="mx-auto flex w-fit items-end gap-1" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/cups/vanilla.webp" alt="" className="w-16 -rotate-6 drop-shadow-lg" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/cups/kala-jamun.webp" alt="" className="w-20 drop-shadow-lg" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/cups/butterscotch.webp" alt="" className="w-16 rotate-6 drop-shadow-lg" />
        </div>
        <p className="mt-6 font-serif text-3xl">No orders yet.</p>
        <p className="mx-auto mt-2 max-w-sm text-[14.5px] text-ink/55">Your first tub is a few taps away. Orders you place will show here with live tracking and invoices.</p>
        <Link href="/products" className="btn-primary mt-7">Browse flavours <ChevronRight size={16} /></Link>
      </div>
    );
  return (
    <div>
      <SectionHead title="Your orders" sub={`${orders.length} order${orders.length === 1 ? "" : "s"} · newest first`} />
      <ul className="space-y-4">
        {orders.map((o) => {
          const qty = o.items.reduce((n, i) => n + i.qty, 0);
          return (
            <li key={o._id} className="overflow-hidden rounded-[24px] border border-ink/10 bg-surface shadow-[0_20px_40px_-34px_rgba(36,18,61,0.6)] transition hover:border-ink/20">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/8 bg-ink/[0.025] px-5 py-3.5 sm:px-6">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-ink/55">
                  <span className="font-bold tracking-wider text-ink">{o.orderNo}</span>
                  <span>{new Date(o.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}</span>
                  <span>Payment {o.paymentStatus.replace("_", " ")}</span>
                </div>
                <span className={clsx("rounded-full px-3 py-1 text-[12px] font-bold ring-1", STATUS_TONE[o.status] ?? "bg-toffee/10 text-toffee ring-toffee/20")}>{o.status}</span>
              </div>
              <div className="flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex shrink-0 -space-x-3">
                    {o.items.slice(0, 3).map((i, n) => (
                      <ItemThumb key={n} name={i.name} variantLabel={i.variantLabel} className="size-14 ring-4 ring-surface" />
                    ))}
                    {o.items.length > 3 && <span className="grid size-14 place-items-center rounded-2xl bg-ink text-[13px] font-bold text-butter ring-4 ring-surface">+{o.items.length - 3}</span>}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{o.items.map((i) => i.name).slice(0, 2).join(", ")}{o.items.length > 2 ? "…" : ""}</p>
                    <p className="mt-0.5 text-[13px] text-ink/55">{qty} item{qty === 1 ? "" : "s"} · <span className="font-semibold text-ink">{inr(o.total)}</span></p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link href={`/account/orders/${o._id}`} className="btn-primary !py-2.5">Track order <ChevronRight size={15} /></Link>
                  {o.paymentStatus === "paid" && <Link href={`/account/orders/${o._id}/invoice`} className="btn-ghost !py-2.5"><FileText size={14} /> Invoice</Link>}
                  <button onClick={() => reorder(o)} className="btn-ghost !py-2.5"><RotateCcw size={14} /> Reorder</button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Addresses({ initial }: { initial: Addr[] }) {
  const [list, setList] = useState(initial);
  const [edit, setEdit] = useState<Addr | null>(null);
  const [err, setErr] = useState("");
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!edit) return;
    setErr("");
    const { _id, ...body } = edit;
    const r = await fetch(_id ? `/api/addresses/${_id}` : "/api/addresses", { method: _id ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json();
    if (!r.ok) return setErr(j.error);
    const fresh = await fetch("/api/addresses").then((x) => x.json());
    setList(fresh.addresses);
    setEdit(null);
  }
  async function del(id: string) {
    await fetch(`/api/addresses/${id}`, { method: "DELETE" });
    setList(list.filter((a) => a._id !== id));
  }
  const f = (k: keyof Addr, label: string, full = false) => (
    <div className={full ? "sm:col-span-2" : ""}>
      <label className="label" htmlFor={`ad-${k}`}>{label}</label>
      <input id={`ad-${k}`} className="field" value={edit?.[k] ?? ""} onChange={(e) => setEdit({ ...edit!, [k]: e.target.value })} />
    </div>
  );
  return (
    <div>
      <SectionHead title="Saved addresses" sub="Used at checkout so you never type them twice." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((a) => {
          const Ic = /office|work/i.test(a.label ?? "") ? Briefcase : /home/i.test(a.label ?? "") ? Home : MapPin;
          return (
            <div key={a._id} className="flex flex-col rounded-[24px] border border-ink/10 bg-surface p-6 shadow-[0_20px_40px_-34px_rgba(36,18,61,0.6)]">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-violet/10 text-toffee"><Ic size={18} /></span>
                <p className="font-serif text-xl">{a.label || "Address"}</p>
              </div>
              <p className="mt-4 text-[14px] font-semibold">{a.name} <span className="font-normal text-ink/50">· {a.mobile}</span></p>
              <p className="mt-1 flex-1 text-[14px] leading-relaxed text-ink/60">{a.house}, {a.street}, {a.area}, {a.city}, {a.district}, {a.state}{a.pincode ? ` – ${a.pincode}` : ""}{a.landmark ? <><br />Near {a.landmark}</> : null}</p>
              <div className="mt-5 flex gap-2 border-t border-ink/8 pt-4 text-[13px]">
                <button onClick={() => setEdit(a)} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold transition hover:bg-ink/5"><Pencil size={13} /> Edit</button>
                <button onClick={() => del(a._id!)} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold text-berry transition hover:bg-berry/10"><Trash2 size={13} /> Delete</button>
              </div>
            </div>
          );
        })}
        {!edit && (
          <button onClick={() => setEdit(BLANK)} className="group grid min-h-52 place-items-center rounded-[24px] border-2 border-dashed border-ink/15 text-[14px] font-semibold text-ink/60 transition hover:border-toffee/50 hover:bg-toffee/[0.04] hover:text-toffee">
            <span className="flex flex-col items-center gap-3">
              <span className="grid size-12 place-items-center rounded-full bg-ink/5 transition group-hover:bg-toffee group-hover:text-white"><Plus size={20} /></span>
              Add a new address
            </span>
          </button>
        )}
      </div>
      {edit && (
        <form onSubmit={save} className="mt-6 grid gap-4 rounded-[24px] border border-ink/10 bg-surface p-6 shadow-[0_20px_40px_-30px_rgba(36,18,61,0.6)] sm:grid-cols-2 sm:p-8">
          <h3 className="font-serif text-2xl sm:col-span-2">{edit._id ? "Edit address" : "New address"}</h3>
          {f("label", "Label (Home, Office…)")}{f("name", "Recipient name")}{f("mobile", "Mobile")}{f("pincode", "PIN code")}{f("house", "House / flat no.")}{f("street", "Street")}{f("area", "Area")}{f("city", "City")}{f("district", "District")}{f("state", "State")}{f("landmark", "Landmark", true)}
          {err && <p className="flex items-center gap-2 rounded-xl bg-berry/[0.06] px-4 py-3 text-sm text-berry sm:col-span-2"><AlertCircle size={15} /> {err}</p>}
          <div className="flex gap-2 sm:col-span-2"><button className="btn-primary">Save address</button><button type="button" onClick={() => setEdit(null)} className="btn-ghost">Cancel</button></div>
        </form>
      )}
    </div>
  );
}

function Profile({ user }: { user: SessionUser }) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [mobile, setMobile] = useState(user.mobile);
  const [msg, setMsg] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState("");
  const [editing, setEditing] = useState(false);
  const [more, setMore] = useState(false);
  const call = async (url: string, body?: unknown) => {
    const r = await fetch(url, { method: url.endsWith("/me") ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
    const j = await r.json().catch(() => ({}));
    return { ok: r.ok, ...j };
  };
  const row = "flex items-center gap-4 px-5 py-4 sm:px-6";
  const verified = (ok: boolean) =>
    ok ? <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-leaf"><CheckCircle2 size={13} /> Verified</span>
       : <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-gold-dark"><AlertCircle size={13} /> Not verified</span>;

  return (
    <div className="mx-auto max-w-2xl">
      {msg && <p className="mb-4 flex items-center gap-2 rounded-xl border border-toffee/20 bg-toffee/[0.06] px-4 py-3 text-[14px] text-toffee" role="status"><CheckCircle2 size={16} /> {msg}</p>}

      {/* the essentials */}
      <div className="overflow-hidden rounded-[24px] border border-ink/10 bg-surface shadow-[0_20px_40px_-34px_rgba(36,18,61,0.6)]">
        <div className="flex items-center justify-between gap-3 border-b border-ink/8 px-5 py-4 sm:px-6">
          <h2 className="font-serif text-[22px] font-[440]">Your profile</h2>
          {!editing && (
            <button onClick={() => setEditing(true)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold text-toffee transition hover:bg-toffee/10">
              <Pencil size={13} /> Edit
            </button>
          )}
        </div>

        {editing ? (
          <form
            className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6"
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy("save");
              const r = await call("/api/auth/me", { name, mobile });
              setBusy("");
              setMsg(r.ok ? "Profile updated." : r.error);
              if (r.ok) setEditing(false);
              router.refresh();
            }}
          >
            <div className="sm:col-span-2"><label className="label" htmlFor="p-name">Full name</label><input id="p-name" className="field" value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="p-mobile">Mobile</label>
              <div className="relative"><Phone size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" /><input id="p-mobile" className="field !pl-11" inputMode="numeric" value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))} /></div>
            </div>
            <div className="flex gap-2 sm:col-span-2">
              <button className="btn-primary" disabled={busy === "save"}>{busy === "save" && <Loader2 size={15} className="animate-spin" />} Save</button>
              <button type="button" onClick={() => { setEditing(false); setName(user.name); setMobile(user.mobile); }} className="btn-ghost">Cancel</button>
            </div>
          </form>
        ) : (
          <dl className="divide-y divide-ink/8">
            <div className={row}><User size={18} className="shrink-0 text-ink/40" /><div className="min-w-0"><dt className="text-[12px] text-ink/50">Name</dt><dd className="truncate text-[15px] font-semibold">{user.name}</dd></div></div>
            <div className={row}><Phone size={18} className="shrink-0 text-ink/40" /><div className="min-w-0 flex-1"><dt className="text-[12px] text-ink/50">Mobile</dt><dd className="text-[15px] font-semibold">+91 {user.mobile}</dd></div>{verified(user.mobileVerified)}</div>
            <div className={row}><Mail size={18} className="shrink-0 text-ink/40" /><div className="min-w-0 flex-1"><dt className="text-[12px] text-ink/50">Email</dt><dd className="truncate text-[15px] font-semibold">{user.email}</dd></div>{verified(user.emailVerified)}</div>
          </dl>
        )}

        <button
          onClick={() => setMore(!more)}
          aria-expanded={more}
          className="flex w-full items-center justify-between border-t border-ink/8 bg-ink/[0.02] px-5 py-3.5 text-[14px] font-semibold transition hover:bg-ink/[0.04] sm:px-6"
        >
          {more ? "Fewer details" : "More details"}
          <ChevronRight size={16} className={clsx("text-ink/40 transition-transform duration-300", more ? "-rotate-90" : "rotate-90")} />
        </button>
      </div>

      {/* everything else, folded away */}
      <AnimatePresence initial={false}>
        {more && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
            <div className="mt-4 divide-y divide-ink/8 overflow-hidden rounded-[24px] border border-ink/10 bg-surface">
              <div className={clsx(row, "flex-wrap")}>
                <ShieldCheck size={18} className="shrink-0 text-ink/40" />
                <div className="min-w-0 flex-1"><p className="text-[15px] font-semibold">Email verification</p><p className="text-[13px] text-ink/55">{user.emailVerified ? "Your email is verified." : "Verify to get order updates by email."}</p></div>
                {!user.emailVerified && (
                  <button className="btn-ghost !py-2 !text-[13px]" onClick={async () => { const r = await call("/api/auth/resend-verification"); setMsg(r.ok ? (r.status === "sent" ? "Verification email sent." : "Email isn't configured yet — please try later.") : r.error); }}>
                    Resend email
                  </button>
                )}
              </div>
              <div className="px-5 py-4 sm:px-6">
                <div className="flex flex-wrap items-center gap-4">
                  <Phone size={18} className="shrink-0 text-ink/40" />
                  <div className="min-w-0 flex-1"><p className="text-[15px] font-semibold">Mobile verification</p><p className="text-[13px] text-ink/55">{user.mobileVerified ? "Your mobile is verified." : "We send a 6-digit code on WhatsApp."}</p></div>
                  {!user.mobileVerified && !otpSent && (
                    <button className="btn-ghost !py-2 !text-[13px]" disabled={busy === "otp"} onClick={async () => { setBusy("otp"); const r = await call("/api/auth/otp/send"); setBusy(""); if (r.ok) setOtpSent(true); setMsg(r.ok ? "Code sent on WhatsApp." : r.error); }}>
                      {busy === "otp" && <Loader2 size={14} className="animate-spin" />} Send OTP
                    </button>
                  )}
                </div>
                {otpSent && (
                  <form className="mt-3 flex gap-2 pl-[34px]" onSubmit={async (e) => { e.preventDefault(); const r = await call("/api/auth/otp/verify", { code: otp }); setMsg(r.ok ? "Mobile verified." : r.error); if (r.ok) router.refresh(); }}>
                    <input value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="6-digit code" className="field max-w-40 tracking-[0.3em]" inputMode="numeric" />
                    <button className="btn-primary">Verify</button>
                  </form>
                )}
              </div>
              <Link href="/forgot-password" className={clsx(row, "transition hover:bg-ink/[0.03]")}>
                <KeyRound size={18} className="shrink-0 text-ink/40" />
                <div className="min-w-0 flex-1"><p className="text-[15px] font-semibold">Change password</p><p className="text-[13px] text-ink/55">We email you a secure link.</p></div>
                <ChevronRight size={16} className="text-ink/35" />
              </Link>
              <Link href="/wishlist" className={clsx(row, "transition hover:bg-ink/[0.03]")}>
                <Heart size={18} className="shrink-0 text-ink/40" />
                <div className="min-w-0 flex-1"><p className="text-[15px] font-semibold">Wishlist</p><p className="text-[13px] text-ink/55">Flavours you saved for later.</p></div>
                <ChevronRight size={16} className="text-ink/35" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
