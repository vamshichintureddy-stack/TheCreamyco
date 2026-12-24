"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import clsx from "clsx";
import type { BannerDTO } from "@/lib/queries";
import type { ProductDTO } from "@/lib/types";
import { inr } from "@/lib/site";
import { Smoke, StudioCup, studioCup } from "../studio/Studio";
import { pickVariant, useQuickAdd } from "./useQuickAdd";

const ROTATE_MS = 7000;
const CHANGE_MS = 650; // the smoke covers the cup before it is changed

/** Top of the homepage. Banners added in Admin > Homepage banners replace the standard one. */
export function Hero({ banners, products }: { banners: BannerDTO[]; products: ProductDTO[] }) {
  return banners.length ? <Banners list={banners} /> : <Flavours products={products} />;
}

/** One flavour cup at a time in the dark studio, changing every 7 seconds behind a roll of smoke. Pointing at the name and price holds the current one still. */
function Flavours({ products }: { products: ProductDTO[] }) {
  const slides = products.flatMap((p) => { const src = studioCup(p); return src ? [{ p, src }] : []; });
  const n = slides.length;
  const [i, setI] = useState(() => Math.max(0, slides.findIndex((s) => s.p.slug === "mango")));
  const [changing, setChanging] = useState(false);
  const [held, setHeld] = useState(false);
  const reduce = useReducedMotion();
  const quickAdd = useQuickAdd();
  const now = slides[i];
  const next = slides[(i + 1) % n]?.src;

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const go = (k: number) => {
    const to = (k + n) % n;
    timers.current.forEach(clearTimeout);
    if (reduce || to === i) { setChanging(false); return setI(to); }
    new window.Image().src = slides[to].src;
    setChanging(true);
    timers.current = [setTimeout(() => setI(to), CHANGE_MS), setTimeout(() => setChanging(false), CHANGE_MS + 400)];
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    if (reduce || held || n < 2) return;
    new window.Image().src = next; // fetched early so the change is never blank
    const t = setTimeout(() => go(i + 1), ROTATE_MS - CHANGE_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, held, reduce, n, next]);

  if (!now) return null;
  const v = pickVariant(now.p, "cup");
  const hold = { onMouseEnter: () => setHeld(true), onMouseLeave: () => setHeld(false) };

  return (
    // Only keyboard focus holds the flavour: a mouse click must not stop the changing.
    <section className={clsx("st-hero", changing && "is-changing")} onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)} onBlur={() => setHeld(false)}>
      <div className="st-stage">
        <picture>
          <source media="(max-width: 767px), (orientation: portrait)" srcSet="/images/scenes/dm.webp" />
          <img className="st-bg" src="/images/scenes/d.webp" alt="" fetchPriority="high" />
        </picture>
        <Smoke />
        <div className="st-spot">
          <AnimatePresence initial={false}>
            <motion.div key={now.p._id} className="absolute inset-0 origin-bottom" initial={{ opacity: 0, scale: reduce ? 1 : 1.09 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ opacity: { duration: 0.5, ease: "easeInOut" }, scale: { duration: 1.3, ease: [0.22, 1, 0.36, 1] } }}>
              <StudioCup src={now.src} alt={`${now.p.name} ice cream cup`} eager />
            </motion.div>
          </AnimatePresence>
        </div>
        <Smoke front />
      </div>

      <div className="st-copy">
        <h1>Rich ice cream, made in Hyderabad.</h1>
        <p>35–40% organic cream, real fruit and whole dry fruits. Made by us for your home, your shop and your restaurant.</p>
        <div className="st-actions">
          <Link href="/products" className="btn-primary">SHOP OUR FLAVOURS</Link>
          <Link href="/wholesale" className="btn-ghost">WHOLESALE ENQUIRY</Link>
        </div>
      </div>

      <div className="st-bar" {...hold}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={now.p._id} className="min-w-0" initial={{ opacity: 0, y: reduce ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduce ? 0 : -8 }} transition={{ duration: 0.3 }}>
            <Link href={`/products/${now.p.slug}`} className="st-name">{now.p.name}</Link>
            {v && <span className="st-price">{inr(v.price)} for a 100 ml cup</span>}
          </motion.div>
        </AnimatePresence>
        <button type="button" className="st-add" disabled={!v || v.stock <= 0} onClick={() => quickAdd(now.p)}>{v && v.stock > 0 ? "Add to cart" : "Sold out"}</button>
        {n > 1 && (
          <span className="st-arrows">
            <button type="button" onClick={() => go(i - 1)} aria-label="Earlier flavour"><ArrowLeft size={19} strokeWidth={1.6} /></button>
            <button type="button" onClick={() => go(i + 1)} aria-label="Next flavour"><ArrowRight size={19} strokeWidth={1.6} /></button>
          </span>
        )}
      </div>
    </section>
  );
}

function Banners({ list }: { list: BannerDTO[] }) {
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (list.length < 2 || reduce || held) return;
    const t = setTimeout(() => setI((k) => (k + 1) % list.length), ROTATE_MS);
    return () => clearTimeout(t);
  }, [i, held, reduce, list.length]);
  const b = list[i];
  return (
    <section className="relative isolate overflow-hidden bg-deep" onFocus={() => setHeld(true)} onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}>
      {list.map((x, k) => x.image && (
        <picture key={x._id} aria-hidden className={clsx("absolute inset-0 -z-20 transition-opacity duration-1000", k === i ? "opacity-100" : "opacity-0")}>
          {x.mobileImage && <source media="(max-width: 640px)" srcSet={x.mobileImage} />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={x.image} alt="" fetchPriority={k ? "low" : "high"} loading={k ? "lazy" : "eager"} className="size-full object-cover" />
        </picture>
      ))}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(14,12,16,0.86)_0%,rgba(14,12,16,0.62)_45%,rgba(14,12,16,0.2)_100%)]" />
      <div className="container-x flex min-h-[min(780px,100svh)] flex-col justify-center pb-20 pt-32">
        <div key={b._id} className="max-w-2xl motion-safe:animate-[filmIn_0.8s_cubic-bezier(0.22,1,0.36,1)_both]" aria-live="polite">
          <h1 className="text-[clamp(2.6rem,5.4vw,5.2rem)] leading-[1.02] tracking-[-0.045em]">{b.title}</h1>
          {b.text && <p className="mt-6 max-w-lg whitespace-pre-line text-[16.5px] leading-relaxed text-ink/80">{b.text}</p>}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/products" className="btn-primary !px-7">SHOP OUR FLAVOURS</Link>
            <Link href="/wholesale" className="btn-ghost !px-7">WHOLESALE ENQUIRY</Link>
            {b.buttonLabel && b.buttonLink && <Link href={b.buttonLink} className="inline-flex min-h-11 items-center self-center px-2 text-[15px] font-semibold underline decoration-ink/40 underline-offset-[6px] hover:decoration-ink">{b.buttonLabel}</Link>}
          </div>
        </div>
        {list.length > 1 && (
          <div className="mt-10 flex gap-1">
            {list.map((x, k) => <button key={x._id} onClick={() => setI(k)} aria-label={`Show banner ${k + 1}`} aria-current={k === i} className="grid h-11 w-12 place-items-center"><span className={clsx("h-0.5 w-10 transition", k === i ? "bg-ink" : "bg-ink/35")} /></button>)}
          </div>
        )}
      </div>
    </section>
  );
}
