"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Loader2, Copy, Trash2, Archive, Pencil, Star, Check, X } from "lucide-react";
import { api, PageTitle, Pill, th, td, toast } from "@/components/admin/ui";
import { inr } from "@/lib/site";
import type { ProductDTO, Variant } from "@/lib/types";
import { productBody, duplicateProduct, deleteProduct } from "@/components/admin/productActions";

export default function Products() {
  const [rows, setRows] = useState<ProductDTO[] | null>(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Variant[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(() => {
    const p = new URLSearchParams(Object.entries({ q, status }).filter(([, v]) => v));
    api<{ items: ProductDTO[] }>(`/api/admin/r/products?${p}`).then((r) => setRows(r.items)).catch(() => setRows([]));
  }, [q, status]);
  useEffect(load, [load]);

  async function save(p: ProductDTO, patch: Partial<ProductDTO>, msg: string) {
    setBusy(p._id);
    try {
      const r = await api<{ item: ProductDTO }>(`/api/admin/r/products/${p._id}`, "PUT", productBody({ ...p, ...patch } as ProductDTO));
      setRows((rs) => rs?.map((x) => (x._id === p._id ? { ...x, ...r.item } : x)) ?? null);
      toast(msg);
      return true;
    } catch (e) { toast((e as Error).message, "error"); return false; } finally { setBusy(null); }
  }

  async function run(p: ProductDTO, fn: () => Promise<unknown>, msg: string) {
    setBusy(p._id);
    try { const done = await fn(); if (done !== false) { toast(msg); load(); } } catch (e) { toast((e as Error).message, "error"); } finally { setBusy(null); }
  }

  const startEdit = (p: ProductDTO) => { setEditing(p._id); setDraft(p.variants.map((v) => ({ ...v }))); };

  return (
    <div>
      <PageTitle title="Products" sub="Add, edit, price, duplicate or delete anything on the shop. Click a price to change it right here.">
        <Link href="/admin/products/new" className="btn-primary !py-2.5"><Plus size={16} /> Add product</Link>
      </PageTitle>
      <div className="mb-4 flex flex-wrap gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="field !w-64 !py-2" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="field !w-auto !py-2"><option value="">All</option><option>active</option><option>draft</option><option>archived</option></select>
        {rows && <span className="self-center text-xs text-navy/50">{rows.length} product{rows.length === 1 ? "" : "s"}</span>}
      </div>
      <div className="overflow-x-auto rounded-2xl border border-navy/10 bg-card">
        <table className="w-full text-sm">
          <thead className="bg-ivory/60"><tr>{["Product", "Category", "Sizes & prices", "Stock", "Status", "Featured", "Actions"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>
            {rows === null ? <tr><td colSpan={7} className="p-10 text-center"><Loader2 className="mx-auto animate-spin" /></td></tr> : rows.length === 0 ? <tr><td colSpan={7} className="p-10 text-center text-navy/50">No products found.</td></tr> : (
              <AnimatePresence initial>
                {rows.map((p, i) => {
                  const isEd = editing === p._id;
                  return (
                    <motion.tr key={p._id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ delay: Math.min(i * 0.03, 0.4), duration: 0.3 }} className={`border-t border-navy/5 transition-colors hover:bg-ivory/40 ${busy === p._id ? "opacity-60" : ""}`}>
                      <td className={td}>
                        <div className="flex items-center gap-3">
                          <motion.span whileHover={{ scale: 1.12, rotate: -4 }} className="size-10 shrink-0 overflow-hidden rounded-lg" style={{ background: p.accent }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            {p.images?.[0] && <img src={p.images[0]} alt="" className="size-full object-cover" />}
                          </motion.span>
                          <span><Link href={`/admin/products/${p._id}`} className="font-bold hover:underline">{p.name}</Link>{p.isPlaceholder && <span className="ml-2 rounded bg-navy px-1.5 py-0.5 text-[10px] text-ivory">SAMPLE</span>}<br /><span className="text-xs text-navy/50">{p.flavour}</span></span>
                        </div>
                      </td>
                      <td className={td}>{p.category}</td>
                      <td className={`${td} text-xs`}>
                        {isEd ? (
                          <div className="space-y-1.5">
                            {draft.map((v, j) => (
                              <div key={j} className="flex items-center gap-1.5">
                                <span className="w-24 truncate">{v.label}</span>
                                <span>₹</span><input type="number" min={0} className="field !w-20 !px-2 !py-1" value={v.price} onChange={(e) => setDraft(draft.map((x, k) => (k === j ? { ...x, price: Number(e.target.value) } : x)))} aria-label={`${v.label} price`} />
                                <input type="number" min={0} className="field !w-16 !px-2 !py-1" value={v.stock} onChange={(e) => setDraft(draft.map((x, k) => (k === j ? { ...x, stock: Number(e.target.value) } : x)))} aria-label={`${v.label} stock`} title="Stock" />
                              </div>
                            ))}
                            <div className="flex gap-1.5 pt-1">
                              <button onClick={async () => { if (await save(p, { variants: draft }, "Prices & stock updated")) setEditing(null); }} className="inline-flex items-center gap-1 rounded-lg bg-navy px-2.5 py-1 font-semibold text-ivory"><Check size={13} /> Save</button>
                              <button onClick={() => setEditing(null)} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-navy/60 hover:bg-navy/5"><X size={13} /> Cancel</button>
                            </div>
                            <p className="text-[10px] text-navy/40">Price ₹ · Stock</p>
                          </div>
                        ) : (
                          <button onClick={() => startEdit(p)} className="group text-left" title="Click to edit prices and stock">
                            {p.variants.map((v) => <span key={v.sku || v.label} className="mr-1 mb-1 inline-block rounded-md bg-ivory/80 px-1.5 py-0.5 transition group-hover:bg-gold/20">{v.label} <b>{inr(v.price)}</b></span>)}
                            <Pencil size={11} className="inline text-navy/30 transition group-hover:text-navy" />
                          </button>
                        )}
                      </td>
                      <td className={td}>{p.variants.reduce((s, v) => s + v.stock, 0)}</td>
                      <td className={td}>
                        <select value={p.status} disabled={busy === p._id} onChange={(e) => save(p, { status: e.target.value } as Partial<ProductDTO>, `Status set to ${e.target.value}`)} className="rounded-full border-0 bg-navy/5 px-2 py-1 text-[11px] font-semibold" aria-label="Status">
                          <option value="active">active</option><option value="draft">draft</option><option value="archived">archived</option>
                        </select>
                      </td>
                      <td className={td}>
                        <motion.button whileTap={{ scale: 0.8 }} onClick={() => save(p, { featured: !p.featured } as Partial<ProductDTO>, p.featured ? "Removed from homepage" : "Featured on homepage")} aria-label="Toggle featured" title="Featured on homepage">
                          <Star size={18} className={p.featured ? "fill-gold text-gold" : "text-navy/25 hover:text-gold"} />
                        </motion.button>
                      </td>
                      <td className={td}>
                        <div className="flex items-center gap-1">
                          <Link href={`/admin/products/${p._id}`} className="rounded-lg p-1.5 hover:bg-navy/5" title="Edit everything"><Pencil size={15} /></Link>
                          <button onClick={() => run(p, () => duplicateProduct(p), "Copy created as a draft")} className="rounded-lg p-1.5 hover:bg-navy/5" title="Duplicate"><Copy size={15} /></button>
                          {p.status !== "archived" && <button onClick={() => run(p, () => api(`/api/admin/r/products/${p._id}`, "DELETE"), "Archived")} className="rounded-lg p-1.5 hover:bg-navy/5" title="Archive (hide from shop)"><Archive size={15} /></button>}
                          <button onClick={() => run(p, () => deleteProduct(p), "Deleted")} className="rounded-lg p-1.5 text-red-600 hover:bg-red-50" title="Delete permanently"><Trash2 size={15} /></button>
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
    </div>
  );
}
