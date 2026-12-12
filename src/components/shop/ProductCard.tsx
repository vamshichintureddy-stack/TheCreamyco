"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Heart, Plus, Check, ArrowUpRight } from "lucide-react";
import clsx from "clsx";
import { SoldOutStamp } from "./SoldOut";
import type { ProductDTO } from "@/lib/types";
import { inr } from "@/lib/site";
import { useCart, useToast, useWishlist } from "@/lib/store";
import { ScoopArt } from "../ScoopArt";
import { TubArt } from "../TubArt";
import { flavourTheme } from "@/lib/flavour-theme";
import { cupPhoto, packOf } from "@/lib/cup-photos";
import { PackShot } from "./PackShot";

export function stockState(p: ProductDTO) {
  const total = p.variants.filter((v) => v.active !== false).reduce((s, v) => s + (v.stock || 0), 0);
  if (total <= 0) return { label: "Out of stock", tone: "out" as const };
  if (p.variants.some((v) => v.active !== false && v.stock > 0 && v.stock <= (v.lowStockThreshold ?? 5)))
    return { label: "Few left", tone: "low" as const };
  return { label: "In stock", tone: "in" as const };
}

function pickInitialVariant(p: ProductDTO, preferredCategory?: string) {
  const active = p.variants.filter((x) => x.active !== false);
  if (!active.length) return undefined;
  if (preferredCategory === "cups") {
    return active.find((v) => /100\s*ml|cup/i.test(v.size || v.label)) ?? active[0];
  }
  if (preferredCategory === "bulk") {
    return active.find((v) => /4\s*litre|bulk/i.test(v.size || v.label)) ?? active[0];
  }
  if (preferredCategory === "family-packs" || preferredCategory === "tubs") {
    return active.find((v) => /1\s*litre|family/i.test(v.size || v.label)) ?? active[0];
  }
  return active.find((v) => /4\s*litre|bulk/i.test(v.size || v.label)) ?? active.find((x) => x.stock > 0) ?? active[0];
}

export function ProductImage({
  p,
  className,
  kind,
  variantLabel,
}: {
  p: ProductDTO;
  className?: string;
  kind?: "cup" | "cone" | "tub";
  /** The selected pack. 1 L shows the family tub, 4 L the bulk box. */
  variantLabel?: string;
}) {
  const pack = packOf(variantLabel);
  if (variantLabel && pack !== "cup")
    return (
      <PackShot
        pack={pack}
        name={p.name}
        slug={p.slug}
        accent={p.accent}
        className={clsx("mt-4 h-[74%] w-[80%] transition-transform duration-700 ease-[var(--ease-silk)] group-hover:-translate-y-2", className)}
      />
    );
  if (p.images?.[0]) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={p.images[0]}
        alt={p.name}
        loading="lazy"
        className={clsx("size-full object-cover transition-transform duration-700 group-hover:scale-105", className)}
      />
    );
  }
  const cup = cupPhoto(p);
  if (cup && kind !== "cone")
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={cup}
        alt={`${p.name} ice cream cup`}
        loading="lazy"
        className={clsx("mt-4 max-h-[80%] w-auto object-contain transition-transform duration-700 ease-[var(--ease-silk)] group-hover:-translate-y-2", className)}
      />
    );
  const k = kind ?? (p.category === "cups" ? "cup" : "tub");
  if (k !== "cone")
    return (
      <TubArt
        theme={flavourTheme(p.slug, p.accent)}
        name={p.name}
        className={clsx("mt-4 max-h-[78%] w-[58%] transition-transform duration-700 ease-[var(--ease-silk)] group-hover:-translate-y-2", className)}
      />
    );
  return (
    <ScoopArt
      accent={p.accent}
      kind={k}
      className={clsx("h-[76%] w-auto transition-transform duration-700 ease-[var(--ease-silk)] group-hover:-translate-y-2 group-hover:scale-105", className)}
      label={`${p.name} illustration`}
    />
  );
}

export function ProductCard({ p, preferredCategory }: { p: ProductDTO; index?: number; preferredCategory?: string }) {
  const add = useCart((s) => s.add);
  const toast = useToast((s) => s.push);
  const { ids, toggle } = useWishlist();
  const activeVariants = p.variants.filter((x) => x.active !== false);
  const [sku, setSku] = useState(() => pickInitialVariant(p, preferredCategory)?.sku ?? activeVariants[0]?.sku);
  const [added, setAdded] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const picked = pickInitialVariant(p, preferredCategory);
    if (picked) setSku(picked.sku);
  }, [p, preferredCategory]);

  const v = activeVariants.find((x) => x.sku === sku) ?? activeVariants[0];
  const st = stockState(p);
  const wished = mounted && ids.includes(p._id);
  const canBuy = st.tone !== "out" && !!v && v.stock > 0;
  const artKind: "cup" | "tub" = v && /100\s*ml|cup/i.test(v.size || v.label) ? "cup" : "tub";

  const onAdd = () => {
    if (!v || !canBuy) return;
    const warn = add({
      productId: p._id,
      sku: v.sku,
      qty: 1,
      name: p.name,
      variantLabel: `${v.label}${v.size ? ` (${v.size})` : ""}`,
      price: v.price,
      image: p.images?.[0],
      accent: p.accent,
      slug: p.slug,
      maxStock: v.stock,
    });
    toast(warn ?? `${p.name} (${v.size || v.label}) added to cart`, warn ? "warn" : "ok");
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="card-luxury group relative flex h-full flex-col overflow-hidden">
      <Link
        href={`/products/${p.slug}`}
        className="relative block aspect-[4/3.9] overflow-hidden"
        style={{ background: `radial-gradient(125% 95% at 50% 100%, ${(p.accent || "#F6F0E5")}75, #F6F0E5 72%)` }}
      >
        <div className="absolute inset-0 grid place-items-center pt-5">
          <ProductImage p={p} kind={artKind} variantLabel={v ? `${v.label} ${v.size ?? ""}` : undefined} />
        </div>
        {st.tone === "out" && !p.isPlaceholder && <SoldOutStamp />}
        <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
          {p.isPlaceholder && <span className="badge bg-navy/90 text-ivory backdrop-blur">Sample</span>}
          {!p.isPlaceholder && (
            <span
              className={clsx(
                "badge backdrop-blur",
                st.tone === "out" ? "bg-cocoa/90 text-ivory" : st.tone === "low" ? "bg-mango text-deep" : "bg-card/90 text-navy"
              )}
            >
              {st.label}
            </span>
          )}
        </div>
      </Link>

      <button
        onClick={() => toast(toggle(p._id) ? "Saved to wishlist" : "Removed from wishlist")}
        aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
        aria-pressed={wished}
        className="absolute right-4 top-4 grid size-10 place-items-center rounded-full border border-navy/5 bg-card/90 shadow-sm backdrop-blur transition hover:scale-105"
      >
        <Heart size={16} className={wished ? "fill-strawberry text-strawberry" : "text-navy/70"} />
      </button>

      <div className="flex flex-1 flex-col p-5">
        {p.flavour && <span className="eyebrow !text-[10px] !tracking-[0.24em]">{p.flavour}</span>}
        <Link href={`/products/${p.slug}`} className="mt-1.5 font-serif text-[1.4rem] leading-tight transition-colors group-hover:text-cocoa">
          {p.name}
        </Link>
        {p.shortDescription && <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-navy/60">{p.shortDescription}</p>}

        {activeVariants.length > 1 && (
          <div className="mt-3.5 flex flex-wrap gap-1.5" role="group" aria-label={`Pack size for ${p.name}`}>
            {activeVariants.map((x) => {
              const selected = x.sku === v?.sku;
              return (
                <button
                  key={x.sku}
                  type="button"
                  onClick={() => setSku(x.sku)}
                  className={clsx(
                    "rounded-full border px-2.5 py-1 text-[11px] font-semibold transition",
                    selected
                      ? "border-navy bg-navy text-ivory"
                      : "border-navy/12 bg-ivory/60 text-navy/70 hover:border-navy/40"
                  )}
                >
                  {x.size || x.label}
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-auto pt-4">
          <div className="flex items-end justify-between border-t border-navy/8 pt-3.5">
            <div>
              {v && (
                <span className="block text-[11px] font-medium uppercase tracking-wider text-navy/50">
                  {v.label}
                  {v.size && ` · ${v.size}`}
                </span>
              )}
              <div className="flex items-baseline gap-1.5">
                {v && <span className="font-serif text-2xl font-semibold">{inr(v.price)}</span>}
                {p.isPlaceholder && <span className="text-[10px] text-cocoa">sample</span>}
              </div>
            </div>
            <Link
              href={`/products/${p.slug}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-navy/65 transition hover:text-navy"
            >
              Details <ArrowUpRight size={13} />
            </Link>
          </div>
          <button
            onClick={onAdd}
            disabled={!canBuy}
            aria-label={`Add ${p.name} to cart`}
            className={clsx(
              "mt-3.5 flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold transition-all duration-300",
              added ? "bg-pistachio text-deep" : "bg-navy text-ivory hover:bg-deep",
              !canBuy && "cursor-not-allowed opacity-40"
            )}
          >
            {added ? <><Check size={16} /> Added to cart</> : st.tone === "out" ? "Out of stock" : <><Plus size={16} /> Add to Cart</>}
          </button>
        </div>
      </div>
    </div>
  );
}
