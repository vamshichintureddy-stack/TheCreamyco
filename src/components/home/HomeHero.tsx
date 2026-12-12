"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { ProductDTO } from "@/lib/types";
import { flavourTheme } from "@/lib/flavour-theme";
import { TubArt } from "../TubArt";
import { cutout } from "./useQuickAdd";

const FACTS = [
  ["35–40%", "organic cream in every batch"],
  ["Real fruit", "pulp and whole dry fruits, never essence"],
  ["Frozen", "cold-chain delivery across Hyderabad"],
];

const ROTATE_MS = 7000;

/**
 * Home hero: one flavour at a time. It moves to the next flavour every 7 seconds.
 * Reduced-motion visitors get no auto-rotation.
 * Every flavour on the menu takes a turn.
 */
export function HomeHero({ products }: { products: ProductDTO[] }) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  const n = products.length;
  const count = n;
  const running = !reduce && count > 1;

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setI((k) => (k + 1) % count), ROTATE_MS);
    return () => clearTimeout(t);
  }, [running, i, count]);

  if (!n) return null;

  const current = products[i];
  const theme = flavourTheme(current.slug, current.accent, i);
  const img = cutout(current);

  return (
    <section
      className="paper relative isolate overflow-hidden pb-14 pt-28 text-ink md:pt-32 lg:pb-16"
    >
      <div className="container-x grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-6">
        {/* copy */}
        <div className="relative z-10 order-2 lg:order-1">
          <p className="eyebrow !text-toffee">Est. Kukatpally, Hyderabad</p>
          <h1 className="mt-5 text-[clamp(2.6rem,5.4vw,5rem)] font-[440] leading-[1.02] tracking-[-0.03em]">
            Small-batch ice cream,{" "}
            <em className="font-[380] text-toffee" style={{ fontVariationSettings: '"SOFT" 100, "WONK" 1' }}>
              heaped high.
            </em>
          </h1>
          <p className="mt-6 max-w-md text-[15.5px] leading-relaxed text-ink/75">
            Churned in our own kitchen with 35–40% organic cream, real fruit and whole dry fruits, then packed into cups, family tubs
            and 4 L party tubs and delivered frozen across Hyderabad.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link href="/products" className="inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-[14px] font-semibold text-butter transition hover:bg-black">
              See the full menu <ArrowRight size={15} />
            </Link>
            <Link href={`/products/${current.slug}`} className="group inline-flex items-baseline gap-2 text-[14px] text-ink/60">
              Now showing
              <span className="font-semibold text-ink underline decoration-ink/25 underline-offset-[6px] group-hover:decoration-ink">{current.name}</span>
            </Link>
          </div>
        </div>

        {/* product */}
        <div className="relative order-1 mx-auto w-full max-w-[230px] sm:max-w-[320px] lg:order-2 lg:max-w-[410px]">
          <motion.div
            className="absolute inset-x-[4%] bottom-[6%] top-[10%] rounded-[48%_52%_46%_54%/55%_50%_50%_45%]"
            initial={false}
            animate={{ backgroundColor: theme.bg }}
            transition={{ duration: 0.7 }}
            aria-hidden
          />
          <p className="hand absolute -right-32 top-[2%] z-10 hidden rotate-[4deg] text-[26px] leading-none text-toffee sm:block lg:-right-28 lg:text-[28px]">
            scooped this morning
            <svg viewBox="0 0 80 40" className="ml-auto mr-10 mt-1 h-8 w-16 text-toffee" aria-hidden>
              <path d="M70 4 C60 22 40 30 12 30 M12 30 l10 -9 M12 30 l12 6" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            </svg>
          </p>
          <div className="relative aspect-[400/460] w-full" aria-live={running ? "off" : "polite"}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current._id}
                className="absolute inset-0"
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, rotate: -2 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                {img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={img} alt={current.name} className="size-full object-contain" />
                ) : (
                  <TubArt theme={theme} name={current.name} size="100 ml" className="size-full" />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* facts strip */}
      <div className="container-x mt-12 lg:mt-14">
        <dl className="grid gap-6 border-t border-ink/15 pt-7 sm:grid-cols-3">
          {FACTS.map(([k, v]) => (
            <div key={k} className="flex items-baseline gap-3">
              <dt className="font-serif text-2xl font-[450] tracking-tight">{k}</dt>
              <dd className="text-sm text-ink/65">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
