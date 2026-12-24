"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Minus, Plus, ShoppingBag, Zap, ChevronDown } from "lucide-react";
import clsx from "clsx";
import type { ProductDTO } from "@/lib/types";
import { inr } from "@/lib/site";
import { useCart, useToast, useWishlist } from "@/lib/store";
import { packOf } from "@/lib/cup-photos";
import { waRetail, waWholesale } from "@/lib/wa";
import { WaButton, WaPageText } from "../WhatsApp";
import { Stars } from "../reviews/Stars";
import { StudioTile } from "../studio/Studio";
import { flyToCart } from "../fx/fly";
import { PincodeCheck } from "./PincodeCheck";
import { ShareButton } from "./ShareButton";
import { SoldOutStamp, NotifyWhenBack } from "./SoldOut";

function Accordion({ title, children, open: initial = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  const [open, setOpen] = useState(initial);
  return (
    <div className="border-b border-navy/10">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between py-4 text-left text-sm font-semibold" aria-expanded={open}>
        {title} <ChevronDown size={16} className={clsx("transition-transform", open && "rotate-180")} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="pb-5 text-sm leading-relaxed text-navy/65">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const pending = "Please ask us before ordering if you need this. We'll add it here once it is confirmed.";

export function ProductDetail({ p, pack: startPack, url, rating }: { p: ProductDTO; pack?: string; url: string; rating?: { avg: number; count: number } | null }) {
  const router = useRouter();
  const variants = p.variants.filter((v) => v.active !== false);
  const [sku, setSku] = useState((variants.find((v) => v.sku === startPack) ?? variants.find((v) => v.stock > 0) ?? variants[0])?.sku);
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const v = variants.find((x) => x.sku === sku) ?? variants[0];
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);
  const toast = useToast((s) => s.push);
  const { ids, toggle } = useWishlist();
  const pack = v ? packOf(`${v.label} ${v.size ?? ""}`) : "cup";
  const wholesale = pack === "bulk";
  const waText = v ? (wholesale ? waWholesale : waRetail)({ name: p.name, size: v.size || v.label, qty, url: `${url}?pack=${encodeURIComponent(v.sku)}` }) : "";
  const out = !v || v.stock <= 0;
  const canBuy = !out;

  const doAdd = () => {
    if (!v || !canBuy) return false;
    const warn = add({ productId: p._id, sku: v.sku, qty, name: p.name, variantLabel: v.label, price: v.price, image: p.images?.[0], accent: p.accent, slug: p.slug, maxStock: v.stock });
    if (warn) toast(warn, "warn");
    return true;
  };

  return (
    <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <motion.div layout data-stage className="relative aspect-square overflow-hidden rounded-xl text-ink">
          <AnimatePresence initial={false}>
            <motion.div key={`${img}-${v?.image ?? pack}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="absolute inset-0">
              <StudioTile cover eager p={p} pack={pack} photo={v?.image ?? (img ? p.images[img] : undefined)} alt={`${p.name} ice cream, ${v?.label ?? "cup"}`} />
            </motion.div>
          </AnimatePresence>
          {p.isPlaceholder && <span className="badge absolute left-5 top-5 bg-navy text-oncta">Sample listing</span>}
          {out && !p.isPlaceholder && <SoldOutStamp key={sku} size="lg" note={variants.some((x) => x.stock > 0) ? "in this size, try another" : "Back soon"} />}
        </motion.div>
        {p.images.length > 1 && (
          <div className="mt-4 flex gap-3">
            {p.images.map((src, i) => (
              <button key={src} onClick={() => setImg(i)} className={clsx("size-20 overflow-hidden rounded-2xl border-2", i === img ? "border-navy" : "border-transparent opacity-70")} aria-label={`Show image ${i + 1}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="size-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        {p.flavour && <p className="eyebrow">{p.flavour}</p>}
        <h1 className="mt-3 font-serif text-[clamp(2.6rem,4.8vw,4.8rem)] font-medium leading-[1] tracking-[-0.045em]">{p.name}</h1>
        {rating && <a href="#reviews" className="mt-4 inline-flex min-h-11 items-center gap-2.5 text-[14.5px]"><Stars n={rating.avg} /> {rating.avg} ({rating.count} review{rating.count > 1 && "s"})</a>}
        {v && (
          <p className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-semibold">{inr(v.price)}</span>
            {v.mrp && v.mrp > v.price && <span className="text-navy/40 line-through">{inr(v.mrp)}</span>}
            <span className="text-xs text-navy/50">{p.isPlaceholder ? "sample price" : "incl. of all taxes"}</span>
          </p>
        )}
        {p.description && <p className="lede mt-6">{p.description}</p>}

        {variants.length > 0 && (
          <div className="mt-8">
            <span className="label">Size</span>
            <div className="flex flex-wrap gap-2">
              {variants.map((x) => (
                <button
                  key={x.sku}
                  onClick={() => { setSku(x.sku); setQty(1); }}
                  className={clsx("rounded-2xl border px-4 py-3 text-left transition", x.sku === sku ? "border-cta bg-cta text-oncta" : "border-navy/15 bg-card hover:border-navy/40", x.stock <= 0 && !p.isPlaceholder && "opacity-50")}
                >
                  <span className="block text-sm font-semibold">{x.label}</span>
                  <span className="block text-xs opacity-70">{[x.size, x.packaging].filter(Boolean).join(" · ") || inr(x.price)}</span>
                </button>
              ))}
            </div>
            {v && (
              <p className={clsx("mt-3 text-sm font-medium", out ? "text-cocoa" : v.stock <= (v.lowStockThreshold ?? 5) ? "text-gold" : "text-leaf")}>
                {out ? "Out of stock" : v.stock <= (v.lowStockThreshold ?? 5) ? `Only ${v.stock} left` : "In stock"}
              </p>
            )}
          </div>
        )}

        {p.isPlaceholder && (
          <p className="mt-6 rounded-2xl border border-dashed border-cocoa/40 bg-ivory p-4 text-sm text-cocoa">
            Sample listing. It can't be ordered until the real product and price are added.
          </p>
        )}
        {(
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-lg border border-navy/15 bg-card">
              <button className="grid size-12 place-items-center disabled:opacity-30" onClick={() => setQty(Math.max(1, qty - 1))} disabled={qty <= 1} aria-label="Decrease quantity"><Minus size={16} /></button>
              <span className="w-8 text-center font-semibold" aria-live="polite">{qty}</span>
              <button className="grid size-12 place-items-center disabled:opacity-30" onClick={() => setQty(Math.min(v?.stock ?? 1, qty + 1))} disabled={!v || qty >= v.stock} aria-label="Increase quantity"><Plus size={16} /></button>
            </div>
            <button disabled={!canBuy} onClick={() => { if (doAdd()) { flyToCart(document.querySelector("[data-stage]")); toast(`${p.name} added to cart`); setOpen(true); } }} className="btn-primary flex-1 !py-4">
              <ShoppingBag size={17} /> {out ? "Out of stock" : "Add to Cart"}
            </button>
            {!out && (
              <button disabled={!canBuy} onClick={() => { if (doAdd()) router.push("/checkout"); }} className="btn-ghost flex-1 !py-4">
                <Zap size={17} /> Buy Now
              </button>
            )}
          </div>
        )}
        {v && (
          <>
            <WaPageText text={waText} />
            <WaButton text={waText} className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-ink/20 text-[14.5px] font-semibold transition hover:border-ink">{wholesale ? "Ask for the wholesale price on WhatsApp" : "Ask about this on WhatsApp"}</WaButton>
            {wholesale && <p className="mt-3 text-[14px] text-ink/65">Buying for a business? <Link href="/wholesale" className="font-semibold text-ink underline underline-offset-4">See wholesale</Link></p>}
          </>
        )}
        {out && !p.isPlaceholder && <NotifyWhenBack productId={p._id} name={p.name} className="mt-4" />}
        <div className="mt-4 flex flex-wrap items-center gap-6">
        <button onClick={() => toast(toggle(p._id) ? "Saved to wishlist" : "Removed from wishlist")} className="inline-flex items-center gap-2 text-sm font-semibold text-navy/70 hover:text-navy">
          <Heart size={16} className={mounted && ids.includes(p._id) ? "fill-strawberry text-strawberry" : ""} /> {mounted && ids.includes(p._id) ? "Saved" : "Save to wishlist"}
        </button>
          <ShareButton name={p.name} className="inline-flex items-center gap-2 text-sm font-semibold text-navy/70 hover:text-navy" />
        </div>

        <div className="mt-10">
          <span className="label">Check delivery</span>
          <PincodeCheck />
        </div>

        <div className="mt-10 border-t border-navy/10">
          <Accordion title="Ingredients" open>{p.ingredients || pending}</Accordion>
          <Accordion title="Allergen information">{p.allergens || pending}</Accordion>
          <Accordion title="Storage instructions">{p.storage || pending}</Accordion>
          <Accordion title="Sizes & packaging">
            <ul className="space-y-1">
              {variants.map((x) => <li key={x.sku}>{x.label}{x.size && `, ${x.size}`}{x.packaging && `, ${x.packaging}`}: {inr(x.price)}</li>)}
            </ul>
          </Accordion>
        </div>
      </div>
    </div>
  );
}
