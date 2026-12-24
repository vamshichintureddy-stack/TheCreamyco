"use client";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2, Copy, ArrowUp, ArrowDown } from "lucide-react";
import { motion } from "framer-motion";
import { duplicateProduct, deleteProduct } from "@/components/admin/productActions";
import { api, PageTitle, toast } from "@/components/admin/ui";
import { MediaField } from "@/components/admin/MediaField";
import type { ProductDTO, Variant } from "@/lib/types";

const blankV = (): Variant => ({ sku: "", label: "", size: "", packaging: "", price: 0, stock: 0, lowStockThreshold: 5, active: true });
const BLANK = { name: "", slug: "", flavour: "", category: "classic", shortDescription: "", description: "", images: [], accent: "#F4E8CF", variants: [blankV()], ingredients: "", allergens: "", storage: "", featured: false, isPlaceholder: false, status: "draft", order: 0 } as unknown as ProductDTO;
const slugify = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function ProductEdit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const isNew = id === "new";
  const [p, setP] = useState<ProductDTO | null>(isNew ? BLANK : null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [ranges, setRanges] = useState<{ slug: string; name: string }[]>([]);
  useEffect(() => { api<{ items: { slug: string; name: string }[] }>("/api/admin/r/categories").then((r) => setRanges(r.items)).catch(() => {}); }, []);
  useEffect(() => { if (!isNew) api<{ item: ProductDTO }>(`/api/admin/r/products/${id}`).then((r) => setP(r.item)).catch((e) => setErr(e.message)); }, [id, isNew]);
  if (!p) return err ? <p className="text-red-600">{err}</p> : <Loader2 className="animate-spin" />;

  const set = <K extends keyof ProductDTO>(k: K, v: ProductDTO[K]) => setP({ ...p, [k]: v });
  const setV = (i: number, k: keyof Variant, v: unknown) => set("variants", p.variants.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const moveV = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= p.variants.length) return;
    const next = [...p.variants];
    [next[i], next[j]] = [next[j], next[i]];
    set("variants", next);
  };

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      const cur = p!;
      const body = { ...cur, variants: cur.variants.map((v) => ({ ...v, sku: v.sku || `${cur.slug}-${slugify(v.label)}` })) } as Record<string, unknown>;
      delete body._id; delete body.createdAt; delete (body as any).updatedAt; delete (body as any).__v; delete body.soldCount;
      if (isNew) {
        const r = await api<{ item: ProductDTO }>("/api/admin/r/products", "POST", body);
        router.replace(`/admin/products/${r.item._id}`);
      } else await api(`/api/admin/r/products/${id}`, "PUT", body);
      setErr("");
      toast(isNew ? "Product created" : "Saved");
    } catch (e) { setErr((e as Error).message); toast((e as Error).message, "error"); } finally { setBusy(false); }
  }

  const T = (k: keyof ProductDTO, label: string, area = false, help?: string) => (
    <div className={area ? "md:col-span-2" : ""}>
      <label className="label">{label}</label>
      {area ? <textarea className="field" rows={3} value={(p[k] as string) ?? ""} onChange={(e) => set(k, e.target.value as never)} /> : <input className="field" value={(p[k] as string) ?? ""} onChange={(e) => set(k, e.target.value as never)} />}
      {help && <p className="mt-1 text-xs text-navy/50">{help}</p>}
    </div>
  );

  return (
    <form onSubmit={save}>
      <PageTitle title={isNew ? "New product" : p.name}>
        {!isNew && <button type="button" onClick={async () => { try { const r = await duplicateProduct(p); toast("Copy created as a draft"); router.push(`/admin/products/${r.item._id}`); } catch (e) { toast((e as Error).message, "error"); } }} className="btn !py-2.5 border border-navy/15"><Copy size={15} /> Duplicate</button>}
        {!isNew && <button type="button" onClick={async () => { if (!confirm("Archive this product? It will disappear from the shop.")) return; try { await api(`/api/admin/r/products/${id}`, "DELETE"); toast("Archived"); router.push("/admin/products"); } catch (e) { toast((e as Error).message, "error"); } }} className="btn !py-2.5 border border-red-200 text-red-700">Archive</button>}
        {!isNew && <button type="button" onClick={async () => { try { if (await deleteProduct({ _id: id, name: p.name })) { toast("Deleted"); router.push("/admin/products"); } } catch (e) { toast((e as Error).message, "error"); } }} className="btn !py-2.5 bg-red-600 text-white"><Trash2 size={15} /> Delete</button>}
        <motion.button whileTap={{ scale: 0.95 }} className="btn-primary !py-2.5" disabled={busy}>{busy && <Loader2 size={15} className="animate-spin" />} Save product</motion.button>
      </PageTitle>
      {err && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</p>}
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <div className="grid gap-4 rounded-2xl bg-card p-6 md:grid-cols-2">
            <div><label className="label">Name</label><input className="field" required value={p.name} onChange={(e) => setP({ ...p, name: e.target.value, slug: isNew ? slugify(e.target.value) : p.slug })} /></div>
            {T("slug", "URL slug", false, "Used in the product link.")}
            {T("flavour", "Range label", false, "Shown above the name, such as Classic Range.")}
            <div><label className="label">Flavour range</label><select className="field" value={p.category} onChange={(e) => set("category", e.target.value)}>{!ranges.some((r) => r.slug === p.category) && <option value={p.category ?? ""}>{p.category || "Choose one"}</option>}{ranges.filter((c) => !["cups", "family-packs", "tubs", "bulk"].includes(c.slug)).map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></div>
            {T("shortDescription", "Short description", true)}
            {T("description", "Full description", true)}
          </div>
          <div className="rounded-2xl bg-card p-6">
            <div className="flex items-center justify-between"><h2 className="font-serif text-2xl">Sizes, prices & stock</h2><button type="button" onClick={() => set("variants", [...p.variants, blankV()])} className="btn-ghost !py-2"><Plus size={14} /> Add size</button></div>
            <div className="mt-4 space-y-3">
              {p.variants.map((v, i) => (
                <div key={i} className="grid grid-cols-2 gap-2 rounded-xl bg-ivory/60 p-3 md:grid-cols-8">
                  <input className="field !py-2 md:col-span-2" placeholder="Label (e.g. 500 ml Tub)" value={v.label} onChange={(e) => setV(i, "label", e.target.value)} required />
                  <input className="field !py-2" placeholder="Size" value={v.size ?? ""} onChange={(e) => setV(i, "size", e.target.value)} />
                  <input className="field !py-2" placeholder="Packaging" value={v.packaging ?? ""} onChange={(e) => setV(i, "packaging", e.target.value)} />
                  <input className="field !py-2" type="number" min={0} placeholder="Price ₹" value={v.price} onChange={(e) => setV(i, "price", Number(e.target.value))} />
                  <input className="field !py-2" type="number" min={0} placeholder="Stock" value={v.stock} onChange={(e) => setV(i, "stock", Number(e.target.value))} title="Stock" />
                  <input className="field !py-2" placeholder="SKU (auto)" value={v.sku} onChange={(e) => setV(i, "sku", e.target.value)} />
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={v.active !== false} onChange={(e) => setV(i, "active", e.target.checked)} /> On</label>
                    {p.variants.length > 1 && (
                      <span className="flex items-center gap-1">
                        <button type="button" onClick={() => moveV(i, -1)} disabled={i === 0} className="text-navy/60 disabled:opacity-25" aria-label="Move size up"><ArrowUp size={14} /></button>
                        <button type="button" onClick={() => moveV(i, 1)} disabled={i === p.variants.length - 1} className="text-navy/60 disabled:opacity-25" aria-label="Move size down"><ArrowDown size={14} /></button>
                        <button type="button" onClick={() => { if (confirm(`Remove the "${v.label || "untitled"}" size? It's removed when you save.`)) set("variants", p.variants.filter((_, j) => j !== i)); }} className="text-red-600" aria-label="Remove size"><Trash2 size={15} /></button>
                      </span>
                    )}
                  </div>
                  <details className="col-span-2 md:col-span-8" open={/4\s*l|bulk/i.test(`${v.label} ${v.size}`) || undefined}>
                    <summary className="cursor-pointer text-xs font-semibold text-navy/60">Photo of this pack and wholesale</summary>
                    <div className="mt-3 grid gap-3 md:grid-cols-[1fr_auto]">
                      <MediaField value={v.image ? [v.image] : []} onChange={(x) => setV(i, "image", x[0] ?? "")} folder="products" multiple={false} />
                      <label className="flex items-center gap-2 self-start text-sm"><input type="checkbox" checked={v.wholesale ?? /4\s*l|bulk/i.test(`${v.label} ${v.size}`)} onChange={(e) => setV(i, "wholesale", e.target.checked)} /> Show in the wholesale section</label>
                    </div>
                  </details>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-navy/50">Prices are tax-inclusive. Stock changes made here are logged in the inventory history.</p>
          </div>
          <div className="grid gap-4 rounded-2xl bg-card p-6 md:grid-cols-2">
            <h2 className="font-serif text-2xl md:col-span-2">Verified product information</h2>
            <p className="-mt-2 text-xs text-navy/50 md:col-span-2">Only publish ingredients and allergens that the company has verified. Leave blank to show "to be published".</p>
            {T("ingredients", "Ingredients", true)}
            {T("allergens", "Allergen information", true)}
            {T("storage", "Storage instructions", true)}
          </div>
        </div>
        <div className="space-y-6">
          <div className="rounded-2xl bg-card p-6">
            <h2 className="font-serif text-2xl">Visibility</h2>
            <select className="field mt-3" value={p.status} onChange={(e) => set("status", e.target.value)}><option value="active">Active (visible)</option><option value="draft">Draft (hidden)</option><option value="archived">Archived</option></select>
            <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={!!p.featured} onChange={(e) => set("featured", e.target.checked)} /> Featured on homepage</label>
            <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={!!p.isPlaceholder} onChange={(e) => set("isPlaceholder", e.target.checked)} /> Sample listing (can't be ordered)</label>
            <div className="mt-3"><label className="label">Sort order</label><input type="number" className="field" value={(p as any).order ?? 0} onChange={(e) => setP({ ...p, order: Number(e.target.value) } as never)} /></div>
          </div>
          <div className="rounded-2xl bg-card p-6">
            <h2 className="font-serif text-2xl">Images</h2>
            <div className="mt-3"><MediaField value={p.images ?? []} onChange={(v) => set("images", v)} folder="products" /></div>
            <div className="mt-4"><label className="label">Flavour colour (used for artwork & backgrounds)</label><div className="flex gap-2"><input type="color" value={p.accent ?? "#F4E8CF"} onChange={(e) => set("accent", e.target.value)} className="h-11 w-14 rounded-lg" /><input className="field" value={p.accent ?? ""} onChange={(e) => set("accent", e.target.value)} /></div></div>
          </div>
        </div>
      </div>
    </form>
  );
}
