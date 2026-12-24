"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Loader2, Search, PackageX, PackageCheck, AlertTriangle, Boxes, ArrowUpRight, ArrowDownRight } from "lucide-react";
import clsx from "clsx";
import { api, PageTitle, Pill, th, td, toast } from "@/components/admin/ui";
import type { ProductDTO } from "@/lib/types";
import { StockControl, StatCard, Segmented, levelOf } from "@/components/admin/StockControl";

type F = "" | "low" | "out";

export default function Inventory() {
  const [products, setProducts] = useState<ProductDTO[] | null>(null);
  const [moves, setMoves] = useState<any[]>([]);
  const [adj, setAdj] = useState<Record<string, string>>({});
  const [q, setQ] = useState("");
  const [f, setF] = useState<F>("");
  const [err, setErr] = useState("");

  const load = async () => {
    const [p, m] = await Promise.all([api<{ items: ProductDTO[] }>("/api/admin/r/products?status=active"), api<{ moves: any[] }>("/api/admin/stock")]);
    setProducts(p.items);
    setMoves(m.moves);
  };
  useEffect(() => { load().catch((e) => setErr(e.message)); }, []);
  const refreshMoves = () => api<{ moves: any[] }>("/api/admin/stock").then((m) => setMoves(m.moves)).catch(() => {});

  const lines = useMemo(() => (products ?? []).flatMap((p) => p.variants.filter((v) => v.active !== false).map((v) => ({ p, v, level: levelOf(v) }))), [products]);
  const counts = useMemo(() => ({ all: lines.length, low: lines.filter((l) => l.level === "low").length, out: lines.filter((l) => l.level === "out").length, units: lines.reduce((s, l) => s + (l.v.stock || 0), 0) }), [lines]);
  const shown = useMemo(() => {
    const n = q.trim().toLowerCase();
    return lines.filter((l) => (!f || l.level === f) && (!n || `${l.p.name} ${l.v.label} ${l.v.sku}`.toLowerCase().includes(n)));
  }, [lines, q, f]);

  const setVariant = (pid: string, sku: string, stock: number) => {
    setProducts((ps) => ps?.map((p) => (p._id === pid ? { ...p, variants: p.variants.map((v) => (v.sku === sku ? { ...v, stock } : v)) } : p)) ?? null);
    refreshMoves();
  };

  async function apply(pid: string, sku: string, sign: 1 | -1) {
    const n = Math.abs(Number(adj[sku]));
    if (!n) return toast("Type how many first", "error");
    try {
      const r = await api<{ stock: number }>("/api/admin/stock", "POST", { productId: pid, sku, change: sign * n, reason: sign > 0 ? "restock" : "adjustment" });
      setAdj({ ...adj, [sku]: "" });
      setVariant(pid, sku, r.stock);
      toast(sign > 0 ? `Added ${n}` : `Removed ${n}`);
    } catch (e) { toast((e as Error).message, "error"); }
  }

  return (
    <div>
      <PageTitle title="Inventory" sub="Every size in one list. Stock goes down by itself when a payment is verified and comes back on eligible cancellations.">
        <Link href="/admin/products" className="btn-ghost !py-2.5">Back to products</Link>
      </PageTitle>
      {err && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</p>}

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Sizes for sale" value={products ? counts.all : "…"} hint="Across live products" icon={<Boxes size={16} />} active={!f} onClick={() => setF("")} />
        <StatCard label="Units in the freezer" value={products ? counts.units.toLocaleString("en-IN") : "…"} tone="ok" icon={<PackageCheck size={16} />} />
        <StatCard label="Running low" value={products ? counts.low : "…"} tone="low" icon={<AlertTriangle size={16} />} active={f === "low"} onClick={() => setF(f === "low" ? "" : "low")} />
        <StatCard label="Sold out" value={products ? counts.out : "…"} tone="out" icon={<PackageX size={16} />} active={f === "out"} onClick={() => setF(f === "out" ? "" : "out")} />
      </div>

      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-[#e8e0f6] bg-white p-3 md:flex-row md:items-center">
        <label className="relative flex-1 md:max-w-xs">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy/35" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search product, size or SKU" className="field !py-2 !pl-9" aria-label="Search stock" />
        </label>
        <Segmented label="Stock level" value={f} onChange={setF} options={[{ v: "", label: "All", count: counts.all }, { v: "low", label: "Low", count: counts.low }, { v: "out", label: "Sold out", count: counts.out }]} />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-navy/10 bg-card">
        <table className="w-full text-sm">
          <thead><tr>{["Product", "Size", "On sale · count", "Add or remove a batch"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>
            {products === null ? <tr><td colSpan={4} className="p-12 text-center"><Loader2 className="mx-auto animate-spin text-navy/40" /></td></tr> :
              shown.length === 0 ? <tr><td colSpan={4} className="p-12 text-center text-navy/50">{f === "out" ? "Nothing is sold out." : f === "low" ? "Nothing is running low." : "No sizes match."}</td></tr> :
              shown.map(({ p, v, level }) => (
                <tr key={v.sku} className={clsx("border-t border-navy/5", level === "out" && "bg-red-50/30")}>
                  <td className={td}>
                    <div className="flex items-center gap-2.5">
                      <span className="size-8 shrink-0 overflow-hidden rounded-lg ring-1 ring-black/5" style={{ background: p.accent }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {p.images?.[0] && <img src={p.images[0]} alt="" className="size-full object-cover" />}
                      </span>
                      <Link href={`/admin/products/${p._id}`} className="font-semibold hover:text-[var(--admin-accent)]">{p.name}</Link>
                    </div>
                  </td>
                  <td className={td}><span className="font-medium">{v.label}</span><br /><span className="font-mono text-[10.5px] text-navy/40">{v.sku}</span></td>
                  <td className={td}><StockControl productId={p._id} v={v} onChange={(s) => setVariant(p._id, v.sku, s)} /></td>
                  <td className={td}>
                    <div className="flex items-center gap-1.5">
                      <input inputMode="numeric" placeholder="Qty" className="field !w-20 !py-1.5 text-center" value={adj[v.sku] ?? ""} onChange={(e) => setAdj({ ...adj, [v.sku]: e.target.value.replace(/\D/g, "") })} aria-label={`Batch size for ${p.name} ${v.label}`} onKeyDown={(e) => e.key === "Enter" && apply(p._id, v.sku, 1)} />
                      <button onClick={() => apply(p._id, v.sku, 1)} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"><ArrowUpRight size={13} /> Restock</button>
                      <button onClick={() => apply(p._id, v.sku, -1)} className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-navy/70 ring-1 ring-[#ded3f0] hover:bg-navy/5" title="Remove damaged, sampled or miscounted stock"><ArrowDownRight size={13} /> Remove</button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-10 text-xl">Stock movement history</h2>
      <p className="mt-1 text-[13px] text-navy/50">The last 200 changes, newest first: orders, cancellations and anything changed here.</p>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-navy/10 bg-card">
        <table className="w-full text-sm">
          <thead><tr>{["When", "Product", "SKU", "Change", "Balance", "Reason", "Note"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>
            {moves.map((m) => (
              <tr key={m._id} className="border-t border-navy/5">
                <td className={`${td} whitespace-nowrap text-xs text-navy/60`}>{new Date(m.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}</td>
                <td className={`${td} font-medium`}>{m.product?.name ?? "—"}</td>
                <td className={`${td} font-mono text-[11px] text-navy/50`}>{m.sku}</td>
                <td className={td}><span className={clsx("inline-flex min-w-10 justify-center rounded-md px-1.5 py-0.5 text-xs font-bold tabular-nums", m.change < 0 ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-700")}>{m.change > 0 ? "+" : ""}{m.change}</span></td>
                <td className={`${td} tabular-nums`}>{m.balanceAfter ?? "—"}</td>
                <td className={td}><Pill v={m.reason} /></td>
                <td className={`${td} text-xs text-navy/60`}>{m.note}</td>
              </tr>
            ))}
            {!moves.length && <tr><td colSpan={7} className="p-8 text-center text-navy/50">No movements yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
