"use client";
import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { Minus, Plus, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { api, toast } from "./ui";
import type { ProductDTO, Variant } from "@/lib/types";

export type StockLevel = "out" | "low" | "ok";
export const levelOf = (v: Variant): StockLevel => (v.stock <= 0 ? "out" : v.stock <= (v.lowStockThreshold ?? 5) ? "low" : "ok");

/** One line summary for a product: how many of its sizes are sold out or running low. */
export function productStock(p: ProductDTO) {
  const sizes = p.variants.filter((v) => v.active !== false);
  const out = sizes.filter((v) => levelOf(v) === "out").length;
  const low = sizes.filter((v) => levelOf(v) === "low").length;
  const total = sizes.reduce((s, v) => s + (v.stock || 0), 0);
  const level: StockLevel = sizes.length > 0 && out === sizes.length ? "out" : out > 0 || low > 0 ? "low" : "ok";
  return { sizes: sizes.length, out, low, total, level };
}

export function StockBadge({ level, children }: { level: StockLevel; children: React.ReactNode }) {
  return (
    <span className={clsx("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold",
      level === "out" ? "bg-red-50 text-red-700 ring-1 ring-red-200" : level === "low" ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200" : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200")}>
      <span className={clsx("size-1.5 rounded-full", level === "out" ? "bg-red-500" : level === "low" ? "bg-amber-500" : "bg-emerald-500")} />
      {children}
    </span>
  );
}

const memKey = (sku: string) => `tcc-admin-last-stock:${sku}`;

/** Saves an exact stock count for one size and returns the new count. */
export async function setStock(productId: string, sku: string, set: number) {
  const r = await api<{ stock: number }>("/api/admin/stock", "POST", { productId, sku, set });
  return r.stock;
}

/**
 * Stock for one size: an on-sale switch (off = sold out on the shop), and a count with − / + that
 * saves by itself. Turning a size back on restores the count it had before it was switched off.
 */
export function StockControl({ productId, v, onChange, compact }: { productId: string; v: Variant; onChange: (stock: number) => void; compact?: boolean }) {
  const [val, setVal] = useState(String(v.stock));
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const skipBlur = useRef(false);
  useEffect(() => setVal(String(v.stock)), [v.stock]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const onSale = v.stock > 0;
  const level = levelOf(v);

  async function commit(next: number, msg?: string) {
    if (timer.current) clearTimeout(timer.current);
    next = Math.max(0, Math.floor(next));
    if (!Number.isFinite(next) || next === v.stock) { setVal(String(v.stock)); return; }
    setBusy(true);
    try {
      if (v.stock > 0 && next === 0) localStorage.setItem(memKey(v.sku), String(v.stock));
      const s = await setStock(productId, v.sku, next);
      onChange(s);
      toast(msg ?? (s === 0 ? `${v.label} marked sold out` : `${v.label}: ${s} in stock`));
    } catch (e) {
      setVal(String(v.stock));
      toast((e as Error).message, "error");
    } finally { setBusy(false); }
  }

  function nudge(d: number) {
    const next = Math.max(0, (Number(val) || 0) + d);
    setVal(String(next));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => commit(next), 700);
  }

  function toggle() {
    if (busy) return;
    if (onSale) return commit(0, `${v.label} is now sold out on the shop`);
    const last = Number(localStorage.getItem(memKey(v.sku)));
    if (last > 0) return commit(last, `${v.label} back on sale (${last} in stock)`);
    setAsking(true);
    setVal("");
    setTimeout(() => input.current?.focus(), 30);
  }

  return (
    <div className={clsx("flex items-center gap-2", compact ? "" : "min-w-[13.5rem]")}>
      <button
        type="button"
        role="switch"
        aria-checked={onSale}
        aria-label={`${v.label}: ${onSale ? "on sale, switch off to mark sold out" : "sold out, switch on to sell again"}`}
        title={onSale ? "On sale. Switch off to mark sold out." : "Sold out. Switch on to sell again."}
        onClick={toggle}
        disabled={busy}
        className={clsx("relative h-5 w-9 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--admin-accent)]", onSale ? "bg-emerald-500" : "bg-slate-300")}
      >
        <motion.span layout transition={{ type: "spring", stiffness: 600, damping: 35 }} className={clsx("absolute top-0.5 size-4 rounded-full bg-white shadow", onSale ? "right-0.5" : "left-0.5")} />
      </button>
      <div className={clsx("flex items-center overflow-hidden rounded-lg border bg-white transition", asking ? "border-[var(--admin-accent)] ring-4 ring-violet-100" : level === "out" ? "border-red-200" : level === "low" ? "border-amber-200" : "border-[#ded3f0]")}>
        <button type="button" onClick={() => nudge(-1)} disabled={busy || (Number(val) || 0) <= 0} className="grid size-7 place-items-center text-navy/50 hover:bg-navy/5 hover:text-navy disabled:opacity-30" aria-label={`One less ${v.label}`}><Minus size={12} /></button>
        <input
          ref={input}
          inputMode="numeric"
          value={val}
          placeholder="Qty"
          onChange={(e) => setVal(e.target.value.replace(/\D/g, "").slice(0, 6))}
          onBlur={() => { setAsking(false); if (skipBlur.current) { skipBlur.current = false; return; } if (val === "") setVal(String(v.stock)); else commit(Number(val)); }}
          onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); if (e.key === "Escape") { skipBlur.current = true; setVal(String(v.stock)); setAsking(false); (e.target as HTMLInputElement).blur(); } }}
          className={clsx("h-7 w-12 border-x border-[#ece4f8] bg-transparent text-center text-[13px] font-semibold tabular-nums outline-none", level === "out" && !asking ? "text-red-600" : level === "low" ? "text-amber-700" : "text-navy")}
          aria-label={`${v.label} stock count`}
        />
        <button type="button" onClick={() => nudge(1)} disabled={busy} className="grid size-7 place-items-center text-navy/50 hover:bg-navy/5 hover:text-navy disabled:opacity-30" aria-label={`One more ${v.label}`}><Plus size={12} /></button>
      </div>
      {busy ? <Loader2 size={14} className="animate-spin text-navy/40" /> : asking ? <span className="text-[11px] text-navy/50">how many?</span> : level !== "ok" ? <StockBadge level={level}>{level === "out" ? "Sold out" : "Low"}</StockBadge> : null}
    </div>
  );
}

export function StatCard({ label, value, hint, tone = "plain", active, onClick, icon }: { label: string; value: React.ReactNode; hint?: string; tone?: "plain" | "ok" | "low" | "out" | "accent"; active?: boolean; onClick?: () => void; icon?: React.ReactNode }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      {...(onClick ? { type: "button" as const, onClick, "aria-pressed": active } : {})}
      className={clsx(
        "group relative w-full overflow-hidden rounded-2xl border bg-white p-4 text-left transition",
        onClick && "hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-18px_rgba(46,14,110,0.35)]",
        active ? "border-[var(--admin-accent)] ring-4 ring-violet-100" : "border-[#e8e0f6]",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-semibold text-navy/55">{label}</span>
        {icon && <span className={clsx("grid size-8 place-items-center rounded-xl", tone === "out" ? "bg-red-50 text-red-600" : tone === "low" ? "bg-amber-50 text-amber-600" : tone === "ok" ? "bg-emerald-50 text-emerald-600" : "bg-violet-50 text-violet-700")}>{icon}</span>}
      </div>
      <div className={clsx("mt-2 text-[26px] font-bold leading-none tabular-nums tracking-tight", tone === "out" ? "text-red-600" : tone === "low" ? "text-amber-600" : "text-navy")}>{value}</div>
      {hint && <p className="mt-1.5 text-[11.5px] text-navy/45">{hint}</p>}
    </Tag>
  );
}

/** Pill-style tab group used for filters on admin lists. */
export function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { v: T; label: string; count?: number }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-xl border border-[#ded3f0] bg-white p-1">
      {options.map((o) => (
        <button key={o.v} type="button" role="radio" aria-checked={value === o.v} onClick={() => onChange(o.v)}
          className={clsx("relative rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition", value === o.v ? "text-white" : "text-navy/60 hover:text-navy")}>
          {value === o.v && <motion.span layoutId={`seg-${label}`} className="absolute inset-0 rounded-lg bg-[var(--admin-accent)]" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
          <span className="relative">{o.label}{o.count !== undefined && <span className={clsx("ml-1.5 tabular-nums", value === o.v ? "text-white/70" : "text-navy/35")}>{o.count}</span>}</span>
        </button>
      ))}
    </div>
  );
}
