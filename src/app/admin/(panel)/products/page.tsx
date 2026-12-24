"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Loader2, Copy, Trash2, Archive, Pencil, Star, Check, X, Search, PackageX, PackageCheck, AlertTriangle, IceCreamCone, Boxes } from "lucide-react";
import clsx from "clsx";
import { api, PageTitle, th, td, toast } from "@/components/admin/ui";
import { inr } from "@/lib/site";
import type { ProductDTO, Variant } from "@/lib/types";
import { productBody, duplicateProduct, deleteProduct } from "@/components/admin/productActions";
import { StockControl, StockBadge, StatCard, Segmented, productStock, levelOf, setStock } from "@/components/admin/StockControl";

type StatusF = "" | "active" | "draft" | "archived";
type StockF = "" | "low" | "out";

const STATUS_TONE: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  draft: "bg-slate-100 text-slate-600 ring-slate-200",
  archived: "bg-slate-100 text-slate-400 ring-slate-200",
};
const pretty = (s?: string) => (s ? s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "—");

export default function Products() {
  const [all, setAll] = useState<ProductDTO[] | null>(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<StatusF>("");
  const [stockF, setStockF] = useState<StockF>("");
  const [cat, setCat] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Variant[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(() => {
    api<{ items: ProductDTO[] }>(`/api/admin/r/products`).then((r) => setAll(r.items)).catch(() => setAll([]));
  }, []);
  useEffect(load, [load]);

  const patchRow = (id: string, fn: (p: ProductDTO) => ProductDTO) => setAll((rs) => rs?.map((x) => (x._id === id ? fn(x) : x)) ?? null);
  const setVariantStock = (id: string, sku: string, stock: number) => patchRow(id, (p) => ({ ...p, variants: p.variants.map((v) => (v.sku === sku ? { ...v, stock } : v)) }));

  // Counts for the cards and tabs.
  const stats = useMemo(() => {
    const ps = all ?? [];
    const live = ps.filter((p) => p.status === "active");
    const sizes = live.flatMap((p) => p.variants.filter((v) => v.active !== false));
    return {
      total: ps.length,
      live: live.length,
      onSale: sizes.filter((v) => v.stock > 0).length,
      sizes: sizes.length,
      low: sizes.filter((v) => levelOf(v) === "low").length,
      out: sizes.filter((v) => levelOf(v) === "out").length,
      byStatus: { "": ps.length, active: live.length, draft: ps.filter((p) => p.status === "draft").length, archived: ps.filter((p) => p.status === "archived").length } as Record<StatusF, number>,
      cats: [...new Set(ps.map((p) => p.category).filter(Boolean) as string[])].sort(),
    };
  }, [all]);

  const rows = useMemo(() => {
    if (!all) return null;
    const needle = q.trim().toLowerCase();
    return all.filter((p) => {
      if (status && p.status !== status) return false;
      if (cat && p.category !== cat) return false;
      if (needle && ![p.name, p.flavour, p.slug, ...p.variants.map((v) => v.sku)].some((s) => s?.toLowerCase().includes(needle))) return false;
      if (stockF) {
        const sizes = p.variants.filter((v) => v.active !== false);
        if (stockF === "out" && !sizes.some((v) => levelOf(v) === "out")) return false;
        if (stockF === "low" && !sizes.some((v) => levelOf(v) === "low")) return false;
      }
      return true;
    });
  }, [all, q, status, cat, stockF]);

  async function save(p: ProductDTO, patch: Partial<ProductDTO>, msg: string) {
    setBusy(p._id);
    try {
      const r = await api<{ item: ProductDTO }>(`/api/admin/r/products/${p._id}`, "PUT", productBody({ ...p, ...patch } as ProductDTO));
      patchRow(p._id, (x) => ({ ...x, ...r.item }));
      toast(msg);
      return true;
    } catch (e) { toast((e as Error).message, "error"); return false; } finally { setBusy(null); }
  }

  async function run(p: ProductDTO, fn: () => Promise<unknown>, msg: string) {
    setBusy(p._id);
    try { const done = await fn(); if (done !== false) { toast(msg); load(); } } catch (e) { toast((e as Error).message, "error"); } finally { setBusy(null); }
  }

  /** Whole flavour sold out (every size to 0), or back on sale from what each size had before. */
  async function allSizes(p: ProductDTO, soldOut: boolean) {
    setBusy(p._id);
    try {
      for (const v of p.variants) {
        if (soldOut && v.stock > 0) {
          localStorage.setItem(`tcc-admin-last-stock:${v.sku}`, String(v.stock));
          setVariantStock(p._id, v.sku, await setStock(p._id, v.sku, 0));
        } else if (!soldOut && v.stock <= 0) {
          const last = Number(localStorage.getItem(`tcc-admin-last-stock:${v.sku}`));
          if (last > 0) setVariantStock(p._id, v.sku, await setStock(p._id, v.sku, last));
        }
      }
      toast(soldOut ? `${p.name} is sold out on the shop` : `${p.name} is back on sale`);
    } catch (e) { toast((e as Error).message, "error"); load(); } finally { setBusy(null); }
  }

  const startEdit = (p: ProductDTO) => { setEditing(p._id); setDraft(p.variants.map((v) => ({ ...v }))); };
  const filtered = !!(q || status || cat || stockF);

  return (
    <div>
      <PageTitle title="Products" sub="Everything on the shop in one place. Flip a size's switch to mark it sold out, change counts with − / +, and click a price to edit it.">
        <Link href="/admin/inventory" className="btn-ghost !py-2.5"><Boxes size={16} /> Stock history</Link>
        <Link href="/admin/products/new" className="btn-primary !py-2.5"><Plus size={16} /> Add product</Link>
      </PageTitle>

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Products" value={all ? stats.total : "…"} hint={all ? `${stats.live} live on the shop` : undefined} icon={<IceCreamCone size={16} />} active={!filtered} onClick={() => { setQ(""); setStatus(""); setCat(""); setStockF(""); }} />
        <StatCard label="Sizes on sale" value={all ? `${stats.onSale}/${stats.sizes}` : "…"} hint="Live products only" tone="ok" icon={<PackageCheck size={16} />} />
        <StatCard label="Running low" value={all ? stats.low : "…"} hint="At or below the low-stock level" tone="low" icon={<AlertTriangle size={16} />} active={stockF === "low"} onClick={() => setStockF(stockF === "low" ? "" : "low")} />
        <StatCard label="Sold out" value={all ? stats.out : "…"} hint="Sizes customers can't order" tone="out" icon={<PackageX size={16} />} active={stockF === "out"} onClick={() => setStockF(stockF === "out" ? "" : "out")} />
      </div>

      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-[#e8e0f6] bg-white p-3 lg:flex-row lg:items-center">
        <label className="relative flex-1 lg:max-w-xs">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy/35" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, flavour or SKU" className="field !py-2 !pl-9" aria-label="Search products" />
        </label>
        <Segmented label="Status" value={status} onChange={setStatus} options={[{ v: "", label: "All", count: stats.byStatus[""] }, { v: "active", label: "Live", count: stats.byStatus.active }, { v: "draft", label: "Draft", count: stats.byStatus.draft }, { v: "archived", label: "Archived", count: stats.byStatus.archived }]} />
        <Segmented label="Stock" value={stockF} onChange={setStockF} options={[{ v: "", label: "Any stock" }, { v: "low", label: "Low", count: stats.low }, { v: "out", label: "Sold out", count: stats.out }]} />
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="field !w-auto !py-2" aria-label="Category">
          <option value="">All categories</option>
          {stats.cats.map((c) => <option key={c} value={c}>{pretty(c)}</option>)}
        </select>
        <div className="flex items-center gap-3 lg:ml-auto">
          {rows && <span className="text-xs text-navy/45">{rows.length} of {stats.total}</span>}
          {filtered && <button onClick={() => { setQ(""); setStatus(""); setCat(""); setStockF(""); }} className="text-xs font-semibold text-[var(--admin-accent)] hover:underline">Clear filters</button>}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-navy/10 bg-card">
        <table className="w-full text-sm">
          <thead><tr>{["Product", "Sizes · price · stock", "Status", "Featured", ""].map((h, i) => <th key={i} className={clsx(th, i === 4 && "text-right")}>{h}</th>)}</tr></thead>
          <tbody>
            {rows === null ? <tr><td colSpan={5} className="p-12 text-center"><Loader2 className="mx-auto animate-spin text-navy/40" /></td></tr> : rows.length === 0 ? (
              <tr><td colSpan={5} className="p-12 text-center">
                <PackageCheck className="mx-auto mb-2 text-navy/25" size={28} />
                <p className="font-semibold">{stockF === "out" ? "Nothing is sold out." : stockF === "low" ? "Nothing is running low." : "No products match."}</p>
                {filtered && <button onClick={() => { setQ(""); setStatus(""); setCat(""); setStockF(""); }} className="mt-1 text-xs font-semibold text-[var(--admin-accent)] hover:underline">Show all products</button>}
              </td></tr>
            ) : (
              <AnimatePresence initial>
                {rows.map((p, i) => {
                  const isEd = editing === p._id;
                  const st = productStock(p);
                  const anyOnSale = p.variants.some((v) => v.stock > 0);
                  return (
                    <motion.tr key={p._id} layout="position" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ delay: Math.min(i * 0.025, 0.3), duration: 0.25 }} className={clsx("border-t border-navy/5", busy === p._id && "opacity-60", p.status !== "active" && "bg-slate-50/50")}>
                      <td className={clsx(td, "min-w-[15rem]")}>
                        <div className="flex items-start gap-3">
                          <span className="relative size-12 shrink-0 overflow-hidden rounded-xl ring-1 ring-black/5" style={{ background: p.accent }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            {p.images?.[0] && <img src={p.images[0]} alt="" className={clsx("size-full object-cover", st.level === "out" && "grayscale")} />}
                          </span>
                          <div className="min-w-0">
                            <Link href={`/admin/products/${p._id}`} className="font-bold leading-tight hover:text-[var(--admin-accent)]">{p.name}</Link>
                            {p.isPlaceholder && <span className="ml-2 rounded bg-navy px-1.5 py-0.5 align-middle text-[10px] text-ivory">SAMPLE</span>}
                            <p className="text-xs text-navy/45">{p.flavour || pretty(p.category)}</p>
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {p.category && <span className="rounded-md bg-violet-50 px-1.5 py-0.5 text-[11px] font-medium text-violet-700">{pretty(p.category)}</span>}
                              {st.level === "out" ? <StockBadge level="out">All sizes sold out</StockBadge> : st.out > 0 ? <StockBadge level="out">{st.out} of {st.sizes} sold out</StockBadge> : st.low > 0 ? <StockBadge level="low">{st.low} running low</StockBadge> : <StockBadge level="ok">{st.total} in stock</StockBadge>}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className={td}>
                        {isEd ? (
                          <div className="space-y-1.5">
                            {draft.map((v, j) => (
                              <div key={j} className="flex items-center gap-2">
                                <span className="w-24 truncate text-xs font-medium">{v.label}</span>
                                <span className="text-xs text-navy/40">₹</span>
                                <input type="number" min={0} className="field !w-24 !px-2 !py-1" value={v.price} onChange={(e) => setDraft(draft.map((x, k) => (k === j ? { ...x, price: Number(e.target.value) } : x)))} aria-label={`${v.label} price`} />
                              </div>
                            ))}
                            <div className="flex gap-1.5 pt-1">
                              <button onClick={async () => { const keep = new Map(p.variants.map((v) => [v.sku, v.stock])); if (await save(p, { variants: draft.map((d) => ({ ...d, stock: keep.get(d.sku) ?? d.stock })) }, "Prices updated")) setEditing(null); }} className="inline-flex items-center gap-1 rounded-lg bg-[var(--admin-accent)] px-2.5 py-1 text-xs font-semibold text-white"><Check size={13} /> Save prices</button>
                              <button onClick={() => setEditing(null)} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs text-navy/60 hover:bg-navy/5"><X size={13} /> Cancel</button>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            {p.variants.map((v) => (
                              <div key={v.sku || v.label} className={clsx("flex items-center gap-3", v.active === false && "opacity-50")}>
                                <button onClick={() => startEdit(p)} className="group flex w-40 shrink-0 items-center justify-between gap-2 rounded-lg px-2 py-1 text-left text-xs hover:bg-violet-50" title="Click to edit prices">
                                  <span className={clsx("truncate", v.stock <= 0 && "text-navy/45 line-through decoration-red-300")}>{v.label}</span>
                                  <span className="flex items-center gap-1 font-bold tabular-nums">{inr(v.price)}<Pencil size={10} className="text-navy/0 transition group-hover:text-navy/50" /></span>
                                </button>
                                {v.active === false ? <span className="text-[11px] text-navy/45">Size hidden</span> : <StockControl productId={p._id} v={v} onChange={(s) => setVariantStock(p._id, v.sku, s)} />}
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className={td}>
                        <select value={p.status} disabled={busy === p._id} onChange={(e) => save(p, { status: e.target.value } as Partial<ProductDTO>, `Status set to ${e.target.value}`)} className={clsx("cursor-pointer rounded-full border-0 py-1 pl-2.5 pr-7 text-[11.5px] font-semibold ring-1", STATUS_TONE[p.status ?? ""] ?? STATUS_TONE.draft)} aria-label="Status">
                          <option value="active">Live</option><option value="draft">Draft</option><option value="archived">Archived</option>
                        </select>
                      </td>
                      <td className={td}>
                        <motion.button whileTap={{ scale: 0.8 }} onClick={() => save(p, { featured: !p.featured } as Partial<ProductDTO>, p.featured ? "Removed from homepage" : "Featured on homepage")} aria-label="Toggle featured" title="Featured on homepage" className="rounded-lg p-1.5 hover:bg-amber-50">
                          <Star size={18} className={p.featured ? "fill-gold text-gold" : "text-navy/25 hover:text-gold"} />
                        </motion.button>
                      </td>
                      <td className={td}>
                        <div className="flex items-center justify-end gap-0.5">
                          {anyOnSale
                            ? <button onClick={() => allSizes(p, true)} className="rounded-lg p-1.5 text-navy/70 hover:bg-red-50 hover:text-red-600" title="Mark every size sold out"><PackageX size={16} /></button>
                            : <button onClick={() => allSizes(p, false)} className="rounded-lg p-1.5 text-navy/70 hover:bg-emerald-50 hover:text-emerald-700" title="Put sizes back on sale with their previous counts"><PackageCheck size={16} /></button>}
                          <Link href={`/admin/products/${p._id}`} className="rounded-lg p-1.5 text-navy/70 hover:bg-navy/5 hover:text-navy" title="Edit everything"><Pencil size={15} /></Link>
                          <button onClick={() => run(p, () => duplicateProduct(p), "Copy created as a draft")} className="rounded-lg p-1.5 text-navy/70 hover:bg-navy/5 hover:text-navy" title="Duplicate"><Copy size={15} /></button>
                          {p.status !== "archived" && <button onClick={() => run(p, () => api(`/api/admin/r/products/${p._id}`, "DELETE"), "Archived")} className="rounded-lg p-1.5 text-navy/70 hover:bg-navy/5 hover:text-navy" title="Archive (hide from shop)"><Archive size={15} /></button>}
                          <button onClick={() => run(p, () => deleteProduct(p), "Deleted")} className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 hover:text-red-600" title="Delete permanently"><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[11.5px] text-navy/40">A sold-out size shows a “Sold out” stamp on the shop, can't be added to the basket, and customers can ask to be told when it's back. Turning it back on emails them.</p>
    </div>
  );
}
