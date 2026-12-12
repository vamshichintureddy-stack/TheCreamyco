"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Plus, Sparkles } from "lucide-react";
import clsx from "clsx";
import type { ProductDTO } from "@/lib/types";
import { ScoopArt } from "../ScoopArt";
import { inr } from "@/lib/site";
import { useCart, useToast } from "@/lib/store";

/** Interactive Flavour Tasting Studio: pick a flavour to preview, inspect packs, and add to cart. */
export function FlavourSelector({ products }: { products: ProductDTO[] }) {
  const [i, setI] = useState(0);
  const [added, setAdded] = useState(false);
  const add = useCart((s) => s.add);
  const toast = useToast((s) => s.push);
  const p = products[i];
  if (!p) return null;

  const activeVariant = p.variants.find((v) => v.active !== false && v.stock > 0) ?? p.variants[0];
  const from = p.variants.length ? Math.min(...p.variants.map((v) => v.price)) : 0;

  function quickAdd() {
    if (!activeVariant || activeVariant.stock <= 0) return;
    const warn = add({
      productId: p._id,
      sku: activeVariant.sku,
      qty: 1,
      name: p.name,
      variantLabel: activeVariant.label,
      price: activeVariant.price,
      image: p.images?.[0],
      accent: p.accent,
      slug: p.slug,
      maxStock: activeVariant.stock,
    });
    toast(warn ?? `${p.name} added to cart`, warn ? "warn" : "ok");
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  }

  return (
    <div className="relative overflow-hidden rounded-[36px] border border-navy/8 bg-card shadow-[0_24px_60px_-28px_rgba(23,33,61,0.18)]">
      <motion.div
        className="pointer-events-none absolute inset-0"
        animate={{ background: `radial-gradient(68% 85% at 76% 55%, ${p.accent}66, #fbf8f2 72%)` }}
        transition={{ duration: 0.7 }}
      />
      <div className="relative grid gap-8 p-6 sm:p-9 md:p-12 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
        <div>
          <p className="eyebrow flex items-center gap-2">
            <Sparkles size={13} className="text-gold-dark" /> Tasting Studio
          </p>
          <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Choose a flavour">
            {products.map((x, k) => (
              <button
                key={x._id}
                role="tab"
                aria-selected={k === i}
                onClick={() => {
                  setI(k);
                  setAdded(false);
                }}
                className={clsx(
                  "flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all duration-300",
                  k === i
                    ? "border-navy bg-navy text-ivory shadow-md"
                    : "border-navy/12 bg-card/80 text-navy/75 hover:border-navy/35 hover:bg-card"
                )}
              >
                <span className="size-3 rounded-full ring-1 ring-black/15" style={{ background: x.accent }} />
                {x.name}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={p._id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
              className="mt-9"
            >
              <p className="eyebrow">
                {p.flavour}
                {p.isPlaceholder && " · sample listing"}
              </p>
              <h3 className="mt-2.5 font-serif text-4xl sm:text-5xl md:text-6xl">{p.name}</h3>
              <p className="lede mt-4 max-w-md">{p.shortDescription}</p>

              {p.variants.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {p.variants.slice(0, 4).map((v) => (
                    <span
                      key={v.sku}
                      className="rounded-full border border-navy/10 bg-ivory/80 px-3 py-1 text-[11px] font-medium text-navy/75"
                    >
                      {v.label} · <b>{inr(v.price)}</b>
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link href={`/products/${p.slug}`} className="btn-primary group">
                  View Product <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                </Link>
                {activeVariant && activeVariant.stock > 0 && (
                  <button
                    type="button"
                    onClick={quickAdd}
                    className={clsx(
                      "btn border transition",
                      added
                        ? "border-pistachio bg-pistachio text-deep"
                        : "border-navy/20 bg-card/85 text-navy hover:border-navy hover:bg-ivory"
                    )}
                  >
                    {added ? <><Check size={15} /> Added</> : <><Plus size={15} /> Quick Add · {inr(activeVariant.price)}</>}
                  </button>
                )}
                {!p.isPlaceholder && !(activeVariant && activeVariant.stock > 0) && (
                  <span className="inline-flex -rotate-3 items-center rounded-lg border-[3px] border-double border-[#b3363b] px-3 py-1.5 text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#b3363b]">Out of stock</span>
                )}
                <span className="text-sm text-navy/60">
                  from <b className="text-navy">{inr(from)}</b>
                  {p.isPlaceholder && " (sample)"}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="relative grid h-[320px] place-items-center md:h-[420px]">
          <motion.div
            className="absolute size-[270px] rounded-full border border-navy/10 md:size-[370px]"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 60, ease: "linear" }}
          >
            <span className="absolute -top-1.5 left-1/2 size-3 rounded-full bg-gold shadow-sm" />
          </motion.div>
          <div className="absolute size-[210px] rounded-full border border-dashed border-gold/45 md:size-[280px]" />

          <AnimatePresence mode="popLayout">
            <motion.div
              key={p._id}
              initial={{ opacity: 0, rotate: -20, y: 45, scale: 0.84 }}
              animate={{ opacity: 1, rotate: 0, y: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 16, y: -35, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 130, damping: 17 }}
              className="relative z-10 h-[82%]"
            >
              {p.images?.[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.images[0]} alt={p.name} className="h-full w-auto rounded-3xl object-contain" />
              ) : (
                <ScoopArt
                  kind={p.category === "tubs" || p.category === "family-packs" ? "tub" : p.category === "cups" ? "cup" : "cone"}
                  accent={p.accent}
                  className="h-full w-auto"
                  label={`${p.name} illustration`}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
