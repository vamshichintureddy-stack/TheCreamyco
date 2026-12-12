import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { PageHero, PlaceholderNote } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { getCatalogues, getProducts } from "@/lib/queries";
import { inr } from "@/lib/site";
import type { ProductDTO } from "@/lib/types";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Ice cream flavours, 4 Litres Bulk, 1 Litre Family Pack, and 100 ml Cup prices at THE CREAMY CO",
  alternates: { canonical: "/pricing" },
};
export const revalidate = 60;

const RANGES = [
  { key: "classic", title: "Our Classic Range" },
  { key: "dry-fruits", title: "Dry Fruits Range" },
  { key: "natural-fruits", title: "Natural Fruits Range" },
];

const PACK_SECTIONS = [
  {
    id: "bulk-4l",
    title: "4 Litres Bulk Packs",
    subtitle: "Official bulk tub rates across Classic, Dry Fruits, and Natural Fruits ranges.",
    match: (v: { size?: string; label: string }) => /4\s*litre|bulk/i.test(v.size || v.label),
  },
  {
    id: "family-1l",
    title: "1 Litre Family Packs",
    subtitle: "All 12 flavours in family tubs for home freezers and gatherings.",
    match: (v: { size?: string; label: string }) => /1\s*litre|family/i.test(v.size || v.label),
  },
  {
    id: "cups-100ml",
    title: "100 ml Cups",
    subtitle: "All 12 flavours in single-serve cups.",
    match: (v: { size?: string; label: string }) => /100\s*ml|cup/i.test(v.size || v.label),
  },
];

function PriceTable({ items, match }: { items: ProductDTO[]; match: (v: { size?: string; label: string }) => boolean }) {
  const rows = items
    .map((p) => {
      const v = p.variants.find((x) => x.active !== false && match(x));
      return v ? { p, v } : null;
    })
    .filter((x): x is { p: ProductDTO; v: ProductDTO["variants"][number] } => !!x);

  if (!rows.length) return null;

  return (
    <div className="mt-5 overflow-x-auto rounded-3xl border border-navy/10 bg-card shadow-sm">
      <table className="w-full min-w-[540px] text-left text-sm">
        <thead className="bg-ivory text-xs uppercase tracking-wider text-navy/60">
          <tr>
            <th className="px-6 py-4 font-semibold">Flavour</th>
            <th className="px-6 py-4 font-semibold">Range</th>
            <th className="px-6 py-4 font-semibold">Size</th>
            <th className="px-6 py-4 font-semibold">Pack</th>
            <th className="px-6 py-4 text-right font-semibold">Price</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ p, v }) => (
            <tr key={p._id + v.sku} className="border-t border-navy/5 transition-colors hover:bg-cream/60">
              <td className="px-6 py-4">
                <Link href={`/products/${p.slug}`} className="flex items-center gap-3 font-semibold hover:text-cocoa">
                  <span className="size-3 rounded-full ring-1 ring-black/10" style={{ background: p.accent }} />
                  {p.name}
                </Link>
              </td>
              <td className="px-6 py-4 text-navy/65">{p.flavour || "—"}</td>
              <td className="px-6 py-4 text-navy/70">{v.size || "—"}</td>
              <td className="px-6 py-4 text-navy/70">{v.label}</td>
              <td className="px-6 py-4 text-right font-serif text-lg font-semibold text-navy">{inr(v.price)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function Pricing() {
  const { products } = await getProducts({});
  const catalogues = await getCatalogues();
  const sample = products.some((p) => p.isPlaceholder);

  return (
    <>
      <PageHero
        eyebrow="Pricing details"
        title={
          <>
            Flavours, sizes <em className="text-gold">&amp; prices.</em>
          </>
        }
        intro="Made with 35–40% organic cream (100% pure milk-based options also available). All prices are in Indian Rupees across 4 Litres Bulk, 1 Litre Family Packs, and 100 ml Cups."
      />

      <section className="container-x py-20">
        {sample && (
          <div className="mb-10">
            <PlaceholderNote>Sample prices shown — official catalogue prices apply once published.</PlaceholderNote>
          </div>
        )}

        {/* 4 Litres Bulk grouped by the 3 official ranges */}
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">4 Litres Bulk</p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl">4 Litres Bulk Packs by Range</h2>
            </div>
            <Link href="/products?category=bulk" className="btn-ghost !py-2.5 text-xs">
              Order 4L Bulk Packs
            </Link>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {RANGES.map((rng) => {
              const items = products.filter((p) => p.category === rng.key);
              return (
                <div key={rng.key} className="card p-6">
                  <h3 className="font-serif text-2xl text-navy">{rng.title}</h3>
                  <p className="mt-1 text-xs text-navy/55">4 Litres Bulk Tub</p>
                  <ul className="mt-5 divide-y divide-navy/8 text-sm">
                    {items.map((p, idx) => {
                      const v4 = p.variants.find((x) => x.active !== false && /4\s*litre|bulk/i.test(x.size || x.label));
                      return (
                        <li key={p._id} className="flex items-center justify-between py-3">
                          <Link href={`/products/${p.slug}`} className="flex items-center gap-2.5 font-medium hover:text-cocoa">
                            <span className="text-xs text-navy/40">{idx + 1}.</span>
                            <span className="size-2.5 rounded-full ring-1 ring-black/10" style={{ background: p.accent }} />
                            <span>{p.name}</span>
                          </Link>
                          <span className="font-serif text-lg font-semibold text-navy">{v4 ? inr(v4.price) : "—"}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </Reveal>

        {/* Full Pack Tables: 4L Bulk, 1L Family Pack, 100 ml Cup */}
        <div className="mt-20 space-y-16">
          {PACK_SECTIONS.map((sec) => (
            <Reveal key={sec.id} id={sec.id}>
              <h2 className="font-serif text-3xl">{sec.title}</h2>
              <p className="mt-1 text-sm text-navy/60">{sec.subtitle}</p>
              <PriceTable items={products} match={sec.match} />
            </Reveal>
          ))}
        </div>
      </section>

      <section id="catalogue" className="bg-ivory py-20">
        <div className="container-x">
          <h2 className="h2">Catalogues &amp; price lists</h2>
          {catalogues.length ? (
            <div className="mt-8 flex flex-wrap gap-3">
              {catalogues.map((c) => (
                <a key={c._id} href={c.url} target="_blank" rel="noopener noreferrer" className="btn-primary">
                  <Download size={16} /> {c.title}
                </a>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-navy/60">
              Downloadable catalogues will be available here soon. For bulk pricing,{" "}
              <Link href="/wholesale#enquiry" className="font-semibold underline">
                send us an enquiry
              </Link>
              .
            </p>
          )}
        </div>
      </section>
    </>
  );
}
