"use client";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { flyToCart } from "../fx/fly";
import { useRouter } from "next/navigation";
import { Heart, Plus, Check, ArrowUpRight } from "lucide-react";
import clsx from "clsx";
import { SoldOutStamp } from "./SoldOut";
import type { ProductDTO } from "@/lib/types";
import { inr } from "@/lib/site";
import { useCart, useToast, useWishlist } from "@/lib/store";
import { packOf } from "@/lib/cup-photos";
import { StudioTile } from "../studio/Studio";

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

export function ProductCard({ p, preferredCategory, moveFromWishlist = false }: { p: ProductDTO; index?: number; preferredCategory?: string; moveFromWishlist?: boolean }) {
  const router = useRouter();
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

  const card = useRef<HTMLDivElement>(null);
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
    const moved = moveFromWishlist && !warn && ids.includes(p._id);
    if (moved) toggle(p._id);
    toast(warn ?? `${p.name} (${v.size || v.label}) ${moved ? "moved from your wishlist to the cart" : "added to cart"}`, warn ? "warn" : "ok");
    if (!warn) flyToCart(card.current);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
    return !warn;
  };

  return (
    <div ref={card} className="card-luxury group relative flex h-full flex-col overflow-hidden">
      <Link
        href={`/products/${p.slug}`}
        className="relative block aspect-[4/3.9] overflow-hidden"
      >
        <StudioTile cover p={p} photo={v?.image} pack={packOf(v && `${v.label} ${v.size ?? ""}`)} alt={`${p.name} ice cream, ${v?.label ?? "cup"}`} />
        {st.tone === "out" && !p.isPlaceholder && <SoldOutStamp />}
        <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
          {p.isPlaceholder && <span className="badge bg-navy/90 text-oncta backdrop-blur">Sample</span>}
          {!p.isPlaceholder && (
            <span
              className={clsx(
                "badge backdrop-blur",
                st.tone === "out" ? "bg-cocoa/90 text-oncta" : st.tone === "low" ? "bg-mango text-oncta" : "bg-deep/70 text-navy"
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
        {p.flavour && <span className="eyebrow !text-[13px]">{p.flavour}</span>}
        <Link href={`/products/${p.slug}`} className="mt-1.5 font-serif text-[1.6rem] font-medium leading-[1.05] tracking-[-0.025em]">
          {p.name}
        </Link>
        {p.shortDescription && <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-navy/60">{p.shortDescription}</p>}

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
                    "min-h-9 rounded-md border px-2.5 py-1 text-[12.5px] font-semibold transition",
                    selected
                      ? "border-navy bg-navy text-oncta"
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
                <span className="block text-[13px] font-medium text-navy/70">
                  {v.label}
                  {v.size && ` · ${v.size}`}
                </span>
              )}
              <div className="flex items-baseline gap-1.5">
                {v && <span className="font-serif text-2xl font-semibold">{inr(v.price)}</span>}
                {p.isPlaceholder && <span className="text-[12.5px] text-cocoa">sample</span>}
              </div>
            </div>
            <Link
              href={`/products/${p.slug}`}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-navy/65 transition hover:text-navy"
            >
              Details <ArrowUpRight size={13} />
            </Link>
          </div>
          <div className="mt-3.5 grid grid-cols-2 gap-2">
          <button
            onClick={onAdd}
            disabled={!canBuy}
            aria-label={`Add ${p.name} to cart`}
            className={clsx(
              "flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-3 text-[13.5px] font-semibold transition-all duration-300",
              added ? "bg-pistachio text-oncta" : "bg-cta text-oncta hover:bg-white",
              !canBuy && "cursor-not-allowed opacity-40"
            )}
          >
            {added ? <><Check size={16} /> Added</> : st.tone === "out" ? "Out of stock" : <><Plus size={16} /> Add to Cart</>}
          </button>
          <button onClick={() => { onAdd(); router.push("/checkout"); }} disabled={!canBuy} aria-label={`Buy ${p.name} now`} className="rounded-lg border border-ink/25 px-2 py-3 text-[13.5px] font-semibold transition hover:border-ink disabled:cursor-not-allowed disabled:opacity-40">Buy Now</button>
          </div>
        </div>
      </div>
    </div>
  );
}
