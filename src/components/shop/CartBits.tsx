"use client";
import { useEffect, useState } from "react";
import { Minus, Plus, Trash2, Truck, Check } from "lucide-react";
import clsx from "clsx";
import { useCart, useLocation, useToast } from "@/lib/store";
import { inr } from "@/lib/site";
import { cupPhoto } from "@/lib/cup-photos";
import type { ProductDTO } from "@/lib/types";

/** − qty + pill; turns into a bin icon at 1 so removing is one tap, like food-delivery apps. */
export function QtyStepper({ qty, max, onChange, onRemove, name, size = "md" }: { qty: number; max: number; onChange: (n: number) => void; onRemove: () => void; name: string; size?: "sm" | "md" }) {
  const b = size === "sm" ? "size-8" : "size-9";
  return (
    <div className="inline-flex items-center rounded-full border border-toffee/30 bg-toffee/[0.06] text-toffee">
      <button type="button" className={clsx("grid place-items-center rounded-full transition hover:bg-toffee/10", b)} onClick={() => (qty <= 1 ? onRemove() : onChange(qty - 1))} aria-label={qty <= 1 ? `Remove ${name}` : `One less ${name}`}>
        {qty <= 1 ? <Trash2 size={14} /> : <Minus size={14} />}
      </button>
      <span className="w-7 text-center text-[14px] font-bold tabular-nums" aria-live="polite">{qty}</span>
      <button type="button" className={clsx("grid place-items-center rounded-full transition hover:bg-toffee/10 disabled:opacity-30", b)} disabled={qty >= max} onClick={() => onChange(qty + 1)} aria-label={`One more ${name}`}>
        <Plus size={14} />
      </button>
    </div>
  );
}

/**
 * Free-delivery progress, from the delivery check the visitor already did.
 * Shows nothing until we know their area, so we never promise a fee we haven't worked out.
 */
export function FreeDeliveryBar({ subtotal }: { subtotal: number }) {
  const r = useLocation((s) => s.result);
  if (!r?.serviceable) return null;
  const fee = r.fee ?? 0;
  const free = r.freeAbove ?? 0;
  const p = r.pricing;
  const km = r.location?.distanceKm;
  if (!fee)
    return (
      <p className="flex items-center gap-2 rounded-2xl bg-leaf/10 px-4 py-3 text-[13.5px] font-semibold text-leaf">
        <Check size={16} /> Free delivery to {r.location?.area || r.zone?.name || "your area"}
        {p && typeof km === "number" && <span className="font-normal text-leaf/80">· {km} km, within our free {p.freeKm} km</span>}
      </p>
    );
  if (!free)
    return (
      <p className="flex flex-wrap items-center gap-x-2 rounded-2xl bg-ink/[0.04] px-4 py-3 text-[13.5px] text-ink/70">
        <Truck size={16} className="text-toffee" /> Delivery {inr(fee)}{p?.gstPercent ? ` + ${p.gstPercent}% GST` : ""} to {r.location?.area || "your area"}
        {p && typeof km === "number" && <span className="text-[12.5px] text-ink/50">· {km} km away, first {p.freeKm} km free, then ₹{p.perKm}/km</span>}
      </p>
    );
  const left = Math.max(0, free - subtotal);
  const pct = Math.min(100, (subtotal / free) * 100);
  return (
    <div className="rounded-2xl bg-ink/[0.04] px-4 py-3">
      <p className="flex items-center gap-2 text-[13.5px]">
        <Truck size={16} className="text-toffee" />
        {left ? <span>Add <b>{inr(left)}</b> more for <b>free delivery</b></span> : <b className="text-leaf">You've unlocked free delivery</b>}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
        <div className={clsx("h-full rounded-full transition-[width] duration-500", left ? "bg-toffee" : "bg-leaf")} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

type Sug = Pick<ProductDTO, "_id" | "name" | "slug" | "accent" | "images" | "variants">;
let cache: Sug[] | null = null;

/** "Complete your treat": cups the visitor hasn't added yet, one tap to add. */
export function Suggestions({ title = "Add a little more", className }: { title?: string; className?: string }) {
  const items = useCart((s) => s.items);
  const add = useCart((s) => s.add);
  const toast = useToast((s) => s.push);
  const [list, setList] = useState<Sug[]>(cache ?? []);
  useEffect(() => {
    if (cache) return;
    fetch("/api/products")
      .then((r) => (r.ok ? r.json() : { products: [] }))
      .then((j) => { cache = j.products ?? []; setList(cache!); })
      .catch(() => {});
  }, []);

  const inCart = new Set(items.map((i) => i.productId));
  const picks = list
    .filter((p) => !inCart.has(p._id))
    .map((p) => {
      const v = [...p.variants].filter((x) => x.stock > 0 && x.active !== false).sort((a, b) => a.price - b.price)[0];
      return v ? { p, v } : null;
    })
    .filter(Boolean)
    .slice(0, 8) as { p: Sug; v: Sug["variants"][number] }[];
  if (!picks.length) return null;

  return (
    <section className={className}>
      <h3 className="font-sans text-[12px] font-bold uppercase tracking-[0.16em] text-ink/50">{title}</h3>
      <ul className="no-scrollbar -mx-1 mt-3 flex gap-2.5 overflow-x-auto px-1 pb-1">
        {picks.map(({ p, v }) => (
          <li key={p._id} className="w-[124px] shrink-0 rounded-2xl border border-ink/10 bg-card p-2.5">
            <span className="grid h-20 place-items-center rounded-xl bg-ivory">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cupPhoto(p) || p.images?.[0]} alt="" className="h-16 w-16 object-contain" />
            </span>
            <p className="mt-2 truncate text-[13px] font-semibold">{p.name}</p>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-[12.5px] text-ink/60">{inr(v.price)}</span>
              <button
                type="button"
                onClick={() => {
                  const warn = add({ productId: p._id, sku: v.sku, qty: 1, name: p.name, variantLabel: v.label, price: v.price, image: p.images?.[0], accent: p.accent, slug: p.slug, maxStock: v.stock });
                  toast(warn || `${p.name} added`, warn ? "warn" : "ok");
                }}
                className="rounded-full border border-toffee/40 px-2.5 py-0.5 text-[12px] font-bold text-toffee transition hover:bg-toffee hover:text-white"
                aria-label={`Add ${p.name} ${v.label}`}
              >
                ADD
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
