"use client";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import clsx from "clsx";
import { CATEGORIES } from "@/lib/site";

export function ShopFilters({ flavours }: { flavours: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [open, setOpen] = useState(false);

  const set = (k: string, v?: string) => {
    const p = new URLSearchParams(sp.toString());
    if (v) p.set(k, v);
    else p.delete(k);
    start(() => router.push(`${pathname}?${p.toString()}`, { scroll: false }));
  };
  const active = (k: string, v: string) => sp.get(k) === v;
  const chip = (on: boolean) => clsx("rounded-full border px-4 py-2 text-xs font-semibold transition", on ? "border-navy bg-navy text-ivory" : "border-navy/15 bg-card hover:border-navy/40");
  const count = ["category", "flavour", "availability", "q"].filter((k) => sp.get(k)).length;

  return (
    <div className={clsx("transition-opacity", pending && "opacity-60")}>
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            set("q", q.trim() || undefined);
          }}
          className="relative flex-1"
        >
          <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/40" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search flavours and products" className="field !rounded-full !pl-11" aria-label="Search products" />
        </form>
        <div className="flex gap-3">
          <select value={sp.get("sort") ?? ""} onChange={(e) => set("sort", e.target.value || undefined)} className="field !w-auto !rounded-full" aria-label="Sort products">
            <option value="">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="popular">Most ordered</option>
          </select>
          <button onClick={() => setOpen(!open)} className="btn-ghost !py-3 md:hidden" aria-expanded={open}>
            <SlidersHorizontal size={16} /> Filters {count > 0 && `(${count})`}
          </button>
        </div>
      </div>
      <div className={clsx("mt-6 space-y-5", !open && "hidden md:block")}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="label !mb-0 mr-2">Type</span>
          <button className={chip(!sp.get("category"))} onClick={() => set("category")}>All</button>
          {CATEGORIES.map((c) => (
            <button key={c.slug} className={chip(active("category", c.slug))} onClick={() => set("category", active("category", c.slug) ? undefined : c.slug)}>{c.name}</button>
          ))}
        </div>
        {flavours.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="label !mb-0 mr-2">Flavour</span>
            {flavours.map((f) => (
              <button key={f} className={chip(active("flavour", f))} onClick={() => set("flavour", active("flavour", f) ? undefined : f)}>{f}</button>
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <span className="label !mb-0 mr-2">Availability</span>
          <button className={chip(active("availability", "in"))} onClick={() => set("availability", active("availability", "in") ? undefined : "in")}>In stock only</button>
          {count > 0 && (
            <button onClick={() => start(() => router.push(pathname, { scroll: false }))} className="ml-2 inline-flex items-center gap-1 text-xs font-semibold text-cocoa">
              <X size={14} /> Clear all
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
