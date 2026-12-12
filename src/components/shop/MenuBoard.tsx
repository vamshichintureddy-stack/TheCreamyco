"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check, Heart, Minus, Plus, Search, X } from "lucide-react";
import clsx from "clsx";
import type { ProductDTO, Variant } from "@/lib/types";
import { inr } from "@/lib/site";
import { useCart, useToast, useWishlist } from "@/lib/store";
import { flavourTheme } from "@/lib/flavour-theme";
import { TubArt } from "../TubArt";
import { SIZES, cutout, type SizeKey } from "../home/useQuickAdd";
import { PackShot } from "./PackShot";
import { SoldOutStamp, NotifyWhenBack } from "./SoldOut";

const RANGES = [
  { key: "classic", name: "Classic", note: "the ones everyone grew up on" },
  { key: "dry-fruits", name: "Dry Fruits", note: "for the ones who pick out the nuts" },
  { key: "natural-fruits", name: "Natural Fruits", note: "real pulp, nothing pretending" },
] as const;
const ALIAS: Record<string, string> = { premium: "dry-fruits", special: "natural-fruits" };
const rangeOf = (p: ProductDTO) => ALIAS[p.category ?? ""] ?? p.category ?? "";

const SIZE_FROM_CATEGORY: Record<string, SizeKey> = { cups: "cup", "family-packs": "family", tubs: "family", bulk: "bulk" };
const SIZE_NOTE: Record<SizeKey, string> = { cup: "single-serve cup", family: "family pack", bulk: "party tub" };

function variantFor(p: ProductDTO, size: SizeKey): Variant | undefined {
  const re = SIZES.find((s) => s.key === size)!.re;
  return p.variants.find((v) => v.active !== false && re.test(`${v.size ?? ""} ${v.label}`));
}
const sizeLabel = (k: SizeKey) => SIZES.find((s) => s.key === k)!.short;

type Sort = "" | "price-asc" | "price-desc" | "popular";

export function MenuBoard({ products, initial }: { products: ProductDTO[]; initial: { category?: string; q?: string; sort?: string; availability?: string } }) {
  const reduce = useReducedMotion();
  const [range, setRange] = useState<string>(RANGES.some((r) => r.key === (ALIAS[initial.category ?? ""] ?? initial.category)) ? (ALIAS[initial.category!] ?? initial.category!) : "all");
  const [size, setSize] = useState<SizeKey>(SIZE_FROM_CATEGORY[initial.category ?? ""] ?? "cup");
  const [q, setQ] = useState(initial.q ?? "");
  const [sort, setSort] = useState<Sort>((initial.sort as Sort) ?? "");
  const [inStock, setInStock] = useState(initial.availability === "in");
  const [open, setOpen] = useState<ProductDTO | null>(null);

  // keep the address bar shareable without reloading the page
  useEffect(() => {
    const p = new URLSearchParams();
    if (range !== "all") p.set("category", range);
    else if (size !== "cup") p.set("category", Object.entries(SIZE_FROM_CATEGORY).find(([, v]) => v === size)![0]);
    if (q.trim()) p.set("q", q.trim());
    if (sort) p.set("sort", sort);
    if (inStock) p.set("availability", "in");
    const s = p.toString();
    window.history.replaceState(null, "", s ? `/products?${s}` : "/products");
  }, [range, size, q, sort, inStock]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: products.length };
    for (const p of products) c[rangeOf(p)] = (c[rangeOf(p)] ?? 0) + 1;
    return c;
  }, [products]);

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const price = (p: ProductDTO) => variantFor(p, size)?.price ?? Infinity;
    const list = products.filter((p) => {
      if (range !== "all" && rangeOf(p) !== range) return false;
      if (needle && ![p.name, p.flavour, p.shortDescription].some((x) => x?.toLowerCase().includes(needle))) return false;
      if (inStock && !((variantFor(p, size)?.stock ?? 0) > 0)) return false;
      return true;
    });
    if (sort === "price-asc") list.sort((a, b) => price(a) - price(b));
    if (sort === "price-desc") list.sort((a, b) => price(b) - price(a));
    if (sort === "popular") list.sort((a, b) => (b.soldCount ?? 0) - (a.soldCount ?? 0));
    return list;
  }, [products, range, q, sort, inStock, size]);

  // group by range only when browsing everything in the default order
  const grouped = range === "all" && !q.trim() && !sort;
  const groups = grouped
    ? [
        ...RANGES.map((r) => ({ key: r.key, title: r.name, note: r.note, items: visible.filter((p) => rangeOf(p) === r.key) })),
        { key: "more", title: "More flavours", note: "", items: visible.filter((p) => !RANGES.some((r) => r.key === rangeOf(p))) },
      ].filter((g) => g.items.length)
    : [{ key: "results", title: "", note: "", items: visible }];

  const filtered = range !== "all" || !!q.trim() || inStock || !!sort;
  const reset = () => {
    setRange("all");
    setQ("");
    setSort("");
    setInStock(false);
  };

  return (
    <>
      {/* ---------- header ---------- */}
      <section className="paper relative overflow-hidden pb-10 pt-32 md:pt-40">
        <div className="container-x">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <p className="eyebrow !text-toffee">The menu · {products.length} flavours</p>
              <h1 className="mt-5 text-[clamp(2.6rem,5.8vw,5.2rem)] font-[430] leading-[0.98] tracking-[-0.035em] text-ink">
                Pick a flavour.{" "}
                <em className="font-[360] text-toffee" style={{ fontVariationSettings: '"SOFT" 100, "WONK" 1' }}>
                  Then pick how much.
                </em>
              </h1>
            </div>
            <p className="max-w-md text-[16px] leading-relaxed text-ink/70 lg:justify-self-end">
              Every flavour comes in a 100 ml cup, a 1 litre family pack and a 4 litre party tub. Choose a size below and the whole menu
              shows that price.
            </p>
          </div>

          {/* range tabs */}
          <LayoutGroup id="ranges">
            <div className="no-scrollbar -mx-5 mt-12 flex gap-1 overflow-x-auto border-b border-ink/15 px-5 sm:mx-0 sm:px-0" role="tablist" aria-label="Flavour range">
              {[{ key: "all", name: "Everything" }, ...RANGES].map((r) => {
                const on = range === r.key;
                return (
                  <button
                    key={r.key}
                    role="tab"
                    aria-selected={on}
                    onClick={() => setRange(r.key)}
                    className={clsx("relative shrink-0 px-4 pb-4 pt-2 font-serif text-[clamp(1.15rem,2vw,1.6rem)] tracking-[-0.015em] transition-colors", on ? "text-ink" : "text-ink/45 hover:text-ink/80")}
                  >
                    {r.name}
                    <sup className="ml-1 font-sans text-[11px] font-semibold text-toffee">{counts[r.key] ?? 0}</sup>
                    {on && <motion.span layoutId="range-underline" className="absolute inset-x-3 -bottom-px h-[3px] rounded-full bg-ink" />}
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </div>
      </section>

      {/* ---------- toolbar ---------- */}
      <div className="relative z-30 border-b border-ink/10 bg-butter/92 backdrop-blur-xl md:sticky md:top-[80px]">
        <div className="container-x flex flex-wrap items-center gap-3 py-3">
          <div className="inline-flex rounded-full border border-ink/15 bg-card/60 p-1" role="group" aria-label="Pack size">
            {SIZES.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setSize(s.key)}
                aria-pressed={size === s.key}
                className={clsx("relative rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors", size === s.key ? "text-butter" : "text-ink/60 hover:text-ink")}
              >
                {size === s.key && <motion.span layoutId="size-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                <span className="relative">{s.short}</span>
              </button>
            ))}
          </div>
          <span className="hand hidden text-[22px] leading-none text-toffee md:inline">← {SIZE_NOTE[size]} prices</span>

          <div className="ml-auto flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <label className="relative flex-1 sm:w-64 sm:flex-none">
              <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" aria-hidden />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search flavours"
                aria-label="Search flavours"
                className="w-full rounded-full border border-ink/15 bg-card/70 py-2.5 pl-9 pr-8 text-[14px] text-ink placeholder:text-ink/40 focus:border-ink focus:outline-none"
              />
              {q && (
                <button onClick={() => setQ("")} aria-label="Clear search" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/50 hover:text-ink">
                  <X size={15} />
                </button>
              )}
            </label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              aria-label="Sort"
              className="rounded-full border border-ink/15 bg-card/70 py-2.5 pl-3.5 pr-8 text-[13px] font-semibold text-ink focus:border-ink focus:outline-none"
            >
              <option value="">Our order</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="popular">Most ordered</option>
            </select>
            <button
              type="button"
              onClick={() => setInStock((v) => !v)}
              aria-pressed={inStock}
              className={clsx("rounded-full border px-3.5 py-2.5 text-[13px] font-semibold transition-colors", inStock ? "border-ink bg-ink text-butter" : "border-ink/15 bg-card/70 text-ink/70 hover:text-ink")}
            >
              In stock
            </button>
          </div>
        </div>
      </div>

      {/* ---------- menu ---------- */}
      <section className="bg-butter pb-24 pt-10 text-ink md:pb-32">
        <div className="container-x">
          {filtered && (
            <p className="mb-6 text-[14px] text-ink/60" aria-live="polite">
              Showing {visible.length} of {products.length} flavours.{" "}
              <button onClick={reset} className="font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink">
                Clear filters
              </button>
            </p>
          )}

          {visible.length === 0 ? (
            <div className="rounded-[28px] border border-dashed border-ink/25 py-20 text-center">
              <p className="hand text-[34px] text-toffee">nothing in the freezer by that name…</p>
              <p className="mt-2 text-[15px] text-ink/60">Try another flavour, or clear the filters.</p>
              <button onClick={reset} className="pill-dark mt-6">Show everything</button>
            </div>
          ) : (
            groups.map((g) => (
              <div key={g.key} className={clsx(grouped && "mt-14 first:mt-4")}>
                {grouped && (
                  <div className="mb-7 flex flex-wrap items-baseline gap-x-5 gap-y-1 border-b border-ink/12 pb-4">
                    <h2 className="text-[clamp(1.8rem,3vw,2.5rem)] font-[440] tracking-[-0.025em]">{g.title}</h2>
                    {g.note && <p className="hand text-[24px] leading-none text-toffee">{g.note}</p>}
                    <span className="ml-auto text-[13px] font-semibold text-ink/45">{g.items.length} flavours</span>
                  </div>
                )}
                <motion.ul layout={!reduce} className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 xl:grid-cols-5">
                  <AnimatePresence initial={false} mode="popLayout">
                    {g.items.map((p, i) => (
                      <FlavourCard key={p._id} p={p} index={i} size={size} onOpen={() => setOpen(p)} />
                    ))}
                  </AnimatePresence>
                </motion.ul>
              </div>
            ))
          )}

          {products.some((p) => p.isPlaceholder) && (
            <p className="mt-14 text-center text-[13px] text-ink/50">Sample listings. Real prices and stock appear once the shop is connected to the database.</p>
          )}
        </div>
      </section>

      <AnimatePresence>{open && <FlavourSheet key={open._id} p={open} startSize={size} onClose={() => setOpen(null)} />}</AnimatePresence>
    </>
  );
}

/* ------------------------------------------------------------------ */

function Art({ p, size, className }: { p: ProductDTO; size: SizeKey; className?: string }) {
  // 1 L and 4 L show the shared family tub / bulk box (no label on the photo); 100 ml shows the flavour's own cup.
  if (size !== "cup") return <PackShot pack={size} name={p.name} slug={p.slug} accent={p.accent} className={className} />;
  const img = cutout(p);
  if (img)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={img} alt="" className={clsx("object-contain", className)} />;
  if (p.images?.[0])
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={p.images[0]} alt="" className={clsx("rounded-[18px] object-cover", className)} />;
  return <TubArt theme={flavourTheme(p.slug, p.accent)} name={p.name} size={sizeLabel(size)} className={className} />;
}

function useAdd() {
  const add = useCart((s) => s.add);
  const toast = useToast((s) => s.push);
  return (p: ProductDTO, v: Variant, qty = 1) => {
    const warn = add({
      productId: p._id,
      sku: v.sku,
      qty,
      name: p.name,
      variantLabel: `${v.label}${v.size ? ` (${v.size})` : ""}`,
      price: v.price,
      image: p.images?.[0],
      accent: p.accent,
      slug: p.slug,
      maxStock: v.stock,
    });
    toast(warn ?? `${qty > 1 ? `${qty} × ` : ""}${p.name} (${v.size || v.label}) added to cart`, warn ? "warn" : "ok");
    return !warn;
  };
}

function Wish({ p, className }: { p: ProductDTO; className?: string }) {
  const { ids, toggle } = useWishlist();
  const toast = useToast((s) => s.push);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const on = mounted && ids.includes(p._id);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        toast(toggle(p._id) ? "Saved to wishlist" : "Removed from wishlist");
      }}
      aria-label={on ? `Remove ${p.name} from wishlist` : `Save ${p.name} to wishlist`}
      aria-pressed={on}
      className={clsx("grid size-9 place-items-center rounded-full bg-card/80 backdrop-blur transition hover:scale-105", className)}
    >
      <Heart size={15} className={on ? "fill-berry text-berry" : "text-ink/60"} />
    </button>
  );
}

function FlavourCard({ p, index, size, onOpen }: { p: ProductDTO; index: number; size: SizeKey; onOpen: () => void }) {
  const reduce = useReducedMotion();
  const add = useAdd();
  const [added, setAdded] = useState(false);
  const theme = flavourTheme(p.slug, p.accent, index);
  const v = variantFor(p, size);
  const out = !v || v.stock <= 0;
  const low = v && v.stock > 0 && v.stock <= (v.lowStockThreshold ?? 5);

  return (
    <motion.li
      layout={!reduce}
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="group relative"
    >
      <button type="button" onClick={onOpen} className="block w-full text-left" aria-label={`${p.name}: see sizes and details`}>
        <div className="relative aspect-square overflow-hidden rounded-[20px]" style={{ background: theme.bg }}>
          <div
            aria-hidden
            className="absolute inset-x-[10%] bottom-[8%] top-[22%] rounded-[48%_52%_46%_54%/55%_50%_50%_45%] bg-white/35 transition-transform duration-700 ease-[var(--ease-silk)] group-hover:scale-110"
          />
          <Art p={p} size={size} className="absolute inset-x-[16%] bottom-[6%] top-[9%] m-auto h-[85%] w-[68%] transition-transform duration-700 ease-[var(--ease-silk)] group-hover:-translate-y-2 group-hover:-rotate-2" />
          {out && <SoldOutStamp />}
          {!out && (low || p.isPlaceholder) && (
            <span className={clsx("absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em]", out ? "bg-ink text-butter" : low ? "bg-mango text-ink" : "bg-card/80 text-ink/70")}>
              {low ? `Only ${v!.stock} left` : "Sample"}
            </span>
          )}
          <span className="absolute inset-x-3 bottom-3 hidden translate-y-2 rounded-full bg-card/85 py-2 text-center text-[12px] font-semibold text-ink opacity-0 backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 md:block">
            See sizes &amp; details
          </span>
        </div>
      </button>
      <Wish p={p} className="absolute right-3 top-3" />

      <div className="mt-3 flex items-start justify-between gap-2 px-0.5">
        <div className="min-w-0">
          <h3 className="truncate font-serif text-[16.5px] font-[460] leading-tight tracking-[-0.01em]">{p.name}</h3>
          <p className="mt-1 text-[13px] text-ink/55">
            {sizeLabel(size)}
            {v && (
              <>
                {" · "}
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={v.sku} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="inline-block font-semibold text-ink">
                    {inr(v.price)}
                  </motion.span>
                </AnimatePresence>
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          disabled={out}
          onClick={() => {
            if (v && add(p, v)) {
              setAdded(true);
              setTimeout(() => setAdded(false), 1300);
            }
          }}
          aria-label={out ? `${p.name} ${sizeLabel(size)} is sold out` : `Add ${p.name} ${sizeLabel(size)} to cart`}
          className={clsx(
            "grid size-9 shrink-0 place-items-center rounded-full transition-all duration-300",
            added ? "bg-leaf text-butter" : "bg-ink text-butter hover:scale-105 hover:bg-black",
            out && "cursor-not-allowed opacity-30"
          )}
        >
          {added ? <Check size={17} /> : <Plus size={17} />}
        </button>
      </div>
      {p.shortDescription && <p className="mt-1 line-clamp-2 hidden px-0.5 text-[12.5px] leading-snug text-ink/55 sm:block">{p.shortDescription}</p>}
    </motion.li>
  );
}

/* ------------------------------------------------------------------ */

function FlavourSheet({ p, startSize, onClose }: { p: ProductDTO; startSize: SizeKey; onClose: () => void }) {
  const reduce = useReducedMotion();
  const add = useAdd();
  const setCartOpen = useCart((s) => s.setOpen);
  const [size, setSize] = useState<SizeKey>(startSize);
  const [qty, setQty] = useState(1);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const theme = flavourTheme(p.slug, p.accent);
  const v = variantFor(p, size);
  const out = !v || v.stock <= 0;
  const max = Math.max(1, Math.min(v?.stock ?? 1, 50));

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCloseRef.current();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      prev?.focus();
    };
  }, []);

  useEffect(() => setQty(1), [size]);

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center md:items-center" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <motion.div className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div
        initial={reduce ? { opacity: 0 } : { y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={reduce ? { opacity: 0 } : { y: 40, opacity: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-[28px] bg-butter text-ink shadow-2xl md:grid-cols-[1fr_1.05fr] md:rounded-[28px]"
      >
        <div className="relative flex min-h-[260px] items-center justify-center p-6 md:min-h-[480px]" style={{ background: theme.bg }}>
          <div aria-hidden className="absolute inset-[12%] rounded-[48%_52%_46%_54%/55%_50%_50%_45%] bg-white/35" />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={size} className="relative h-[230px] w-[200px] md:h-[400px] md:w-[350px]" initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              <Art p={p} size={size} className="size-full" />
            </motion.div>
          </AnimatePresence>
          {out && <SoldOutStamp key={size} size="lg" note="in this size" />}
        </div>

        <div className="flex flex-col p-6 sm:p-8 md:p-10">
          <div className="flex items-start justify-between gap-4">
            <p className="eyebrow !text-toffee">{p.flavour ?? "Ice cream"}</p>
            <div className="flex gap-2">
              <Wish p={p} className="border border-ink/10" />
              <button ref={closeRef} onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full border border-ink/10 bg-card/80 hover:bg-card">
                <X size={16} />
              </button>
            </div>
          </div>
          <h2 id="sheet-title" className="mt-3 text-[clamp(2rem,3.6vw,2.9rem)] font-[440] leading-[1.02] tracking-[-0.03em]">{p.name}</h2>
          {p.shortDescription && <p className="mt-3 text-[15.5px] leading-relaxed text-ink/70">{p.shortDescription}</p>}

          <p className="mt-7 text-[12px] font-semibold uppercase tracking-[0.16em] text-ink/55">Choose a size</p>
          <div className="mt-3 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Pack size">
            {SIZES.map((s) => {
              const sv = variantFor(p, s.key);
              const on = size === s.key;
              const soldOut = !sv || sv.stock <= 0;
              return (
                <button
                  key={s.key}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setSize(s.key)}
                  className={clsx("rounded-2xl border px-3 py-3 text-left transition-colors", on ? "border-ink bg-ink text-butter" : "border-ink/15 bg-card/60 hover:border-ink/40")}
                >
                  <span className="block text-[15px] font-bold">{s.short}</span>
                  <span className={clsx("block text-[12px]", on ? "text-butter/70" : "text-ink/55")}>{soldOut ? "sold out" : sv ? inr(sv.price) : "—"}</span>
                </button>
              );
            })}
          </div>
          <p className="hand mt-2 text-[22px] text-toffee">{SIZE_NOTE[size]}</p>

          <div className="mt-auto pt-6">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-ink/15 bg-card/70">
                <button onClick={() => setQty((n) => Math.max(1, n - 1))} disabled={qty <= 1 || out} aria-label="One less" className="grid size-11 place-items-center disabled:opacity-30">
                  <Minus size={15} />
                </button>
                <span className="w-7 text-center font-semibold tabular-nums" aria-live="polite">{qty}</span>
                <button onClick={() => setQty((n) => Math.min(max, n + 1))} disabled={qty >= max || out} aria-label="One more" className="grid size-11 place-items-center disabled:opacity-30">
                  <Plus size={15} />
                </button>
              </div>
              <button
                type="button"
                disabled={out}
                onClick={() => {
                  if (v && add(p, v, qty)) {
                    onClose();
                    setCartOpen(true);
                  }
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-ink px-5 py-3.5 text-[14px] font-semibold text-butter transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-40"
              >
                {out ? "Sold out in this size" : <>Add to cart · {inr((v?.price ?? 0) * qty)}</>}
              </button>
            </div>
            {out && !p.isPlaceholder && <NotifyWhenBack productId={p._id} name={p.name} className="mt-4" />}
            <Link href={`/products/${p.slug}`} className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-semibold underline decoration-ink/25 underline-offset-[6px] hover:decoration-ink">
              Ingredients, storage &amp; full details <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
