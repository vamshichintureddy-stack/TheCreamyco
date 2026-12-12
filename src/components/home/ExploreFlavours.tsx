"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Plus } from "lucide-react";
import type { ProductDTO } from "@/lib/types";
import { inr } from "@/lib/site";
import { flavourTheme } from "@/lib/flavour-theme";
import { TubArt } from "../TubArt";
import { cutout, pickVariant, useQuickAdd } from "./useQuickAdd";

export function ExploreFlavours({ products }: { products: ProductDTO[] }) {
  const quickAdd = useQuickAdd();

  return (
    <section id="menu" className="relative bg-paper-deep py-20 text-ink md:py-28">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 border-b border-ink/15 pb-8 md:flex-row md:items-end">
          <div>
            <p className="eyebrow !text-toffee">The menu</p>
            <h2 className="mt-4 text-[clamp(2rem,3.8vw,3.25rem)] font-[440] leading-[1.05] tracking-[-0.025em]">
              {products.length} flavours, <em className="font-[380] text-toffee">one freezer.</em>
            </h2>
          </div>
          <p className="max-w-sm text-[15px] leading-relaxed text-ink/70">
            Every flavour comes as a 100 ml cup, a 1 litre family tub and a 4 litre tub for parties. Prices below are for the cup.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {products.map((p, k) => {
            const t = flavourTheme(p.slug, p.accent, k);
            const v = pickVariant(p, "cup");
            const img = cutout(p);
            return (
              <motion.article
                key={p._id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.6, delay: (k % 6) * 0.05 }}
                className="group flex flex-col"
              >
                <Link
                  href={`/products/${p.slug}`}
                  className="relative block overflow-hidden rounded-[20px] px-[16%] pb-[8%] pt-[12%] transition-colors"
                  style={{ background: t.bg }}
                >
                  <div className="transition-transform duration-500 ease-[var(--ease-silk)] group-hover:-translate-y-1.5">
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={img} alt="" className="aspect-[400/460] w-full object-contain" />
                    ) : (
                      <TubArt theme={t} name={p.name} className="w-full" />
                    )}
                  </div>
                  <span className="sr-only">{p.name}</span>
                </Link>
                <div className="mt-3 flex items-start justify-between gap-2 px-0.5">
                  <div>
                    <h3 className="font-serif text-[16.5px] font-[480] leading-tight tracking-[-0.01em]">
                      <Link href={`/products/${p.slug}`} className="hover:underline hover:decoration-ink/30 hover:underline-offset-4">
                        {p.name}
                      </Link>
                    </h3>
                    <p className="mt-0.5 text-[12.5px] text-ink/60">
                      {v ? inr(v.price) : "—"} · {v?.size ?? "100 ml"} cup
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => quickAdd(p, "cup")}
                    aria-label={`Add ${p.name} 100 ml cup to cart`}
                    className="grid size-8 shrink-0 place-items-center rounded-full border border-ink/20 text-ink transition hover:border-ink hover:bg-ink hover:text-butter"
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>

        <div className="mt-14 text-center">
          <Link href="/products" className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-[14px] font-semibold text-butter transition hover:bg-black">
            Order family packs &amp; 4 L tubs <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}
