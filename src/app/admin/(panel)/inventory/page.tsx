"use client";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { api, PageTitle, Pill, th, td } from "@/components/admin/ui";
import type { ProductDTO } from "@/lib/types";

export default function Inventory() {
  const [products, setProducts] = useState<ProductDTO[] | null>(null);
  const [moves, setMoves] = useState<any[]>([]);
  const [adj, setAdj] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const load = async () => {
    const [p, m] = await Promise.all([api<{ items: ProductDTO[] }>("/api/admin/r/products?status=active"), api<{ moves: any[] }>("/api/admin/stock")]);
    setProducts(p.items);
    setMoves(m.moves);
  };
  useEffect(() => { load().catch((e) => setMsg(e.message)); }, []);
  async function apply(pid: string, sku: string, reason: "restock" | "adjustment") {
    const change = Number(adj[sku]);
    if (!change) return;
    try {
      await api("/api/admin/stock", "POST", { productId: pid, sku, change, reason });
      setAdj({ ...adj, [sku]: "" });
      setMsg("Stock updated");
      load();
    } catch (e) { setMsg((e as Error).message); }
  }
  return (
    <div>
      <PageTitle title="Inventory" sub="Stock is deducted automatically when a payment is verified and restored on eligible cancellations." />
      {msg && <p className="mb-4 rounded-xl bg-ivory p-3 text-sm">{msg}</p>}
      <div className="overflow-x-auto rounded-2xl border border-navy/10 bg-card">
        <table className="w-full text-sm">
          <thead className="bg-ivory/60"><tr>{["Product", "Size", "SKU", "In stock", "Status", "Adjust (+/−)"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>
            {products === null ? <tr><td colSpan={6} className="p-10 text-center"><Loader2 className="mx-auto animate-spin" /></td></tr> :
              products.flatMap((p) => p.variants.map((v) => (
                <tr key={v.sku} className="border-t border-navy/5">
                  <td className={td}>{p.name}</td>
                  <td className={td}>{v.label}</td>
                  <td className={`${td} text-xs`}>{v.sku}</td>
                  <td className={`${td} font-semibold`}>{v.stock}</td>
                  <td className={td}><Pill v={v.stock <= 0 ? "Out of stock" : v.stock <= (v.lowStockThreshold ?? 5) ? "Low" : "OK"} /></td>
                  <td className={td}>
                    <div className="flex gap-1">
                      <input type="number" className="field !w-24 !py-1.5" value={adj[v.sku] ?? ""} onChange={(e) => setAdj({ ...adj, [v.sku]: e.target.value })} />
                      <button onClick={() => apply(p._id, v.sku, "restock")} className="btn-ghost !px-3 !py-1.5 text-xs">Restock</button>
                      <button onClick={() => apply(p._id, v.sku, "adjustment")} className="btn-ghost !px-3 !py-1.5 text-xs">Adjust</button>
                    </div>
                  </td>
                </tr>
              )))}
          </tbody>
        </table>
      </div>
      <h2 className="mt-10 font-serif text-2xl">Stock movement history</h2>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-navy/10 bg-card">
        <table className="w-full text-sm">
          <thead className="bg-ivory/60"><tr>{["When", "Product", "SKU", "Change", "Balance", "Reason", "Note"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>
            {moves.map((m) => (
              <tr key={m._id} className="border-t border-navy/5">
                <td className={`${td} whitespace-nowrap text-xs`}>{new Date(m.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "short", timeStyle: "short" })}</td>
                <td className={td}>{m.product?.name}</td>
                <td className={`${td} text-xs`}>{m.sku}</td>
                <td className={`${td} font-semibold ${m.change < 0 ? "text-red-600" : "text-emerald-700"}`}>{m.change > 0 ? "+" : ""}{m.change}</td>
                <td className={td}>{m.balanceAfter ?? "—"}</td>
                <td className={td}><Pill v={m.reason} /></td>
                <td className={`${td} text-xs`}>{m.note}</td>
              </tr>
            ))}
            {!moves.length && <tr><td colSpan={7} className="p-6 text-center text-navy/50">No movements yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
