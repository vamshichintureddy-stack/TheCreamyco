"use client";
import Link from "next/link";
import { useState } from "react";
import clsx from "clsx";
import type { ProductDTO } from "@/lib/types";
import { inr } from "@/lib/site";
import { StudioTile } from "../studio/Studio";
import { pickVariant, useQuickAdd } from "./useQuickAdd";

/** Every flavour cup in the studio, with its price. Can be narrowed to one range. */
export function FlavourGrid({ products, ranges }: { products: ProductDTO[]; ranges: { slug: string; name: string }[] }) {
  const [range, setRange] = useState("");
  const quickAdd = useQuickAdd();
  const tabs = [{ slug: "", name: "All flavours" }, ...ranges.filter((r) => products.some((p) => p.category === r.slug))];
  const list = products.filter((p) => !range || p.category === range);
  return (
    <div>
      {tabs.length > 2 && (
        <div className="no-scrollbar -mx-5 mb-8 flex gap-6 overflow-x-auto border-b border-ink/12 px-5 sm:mx-0 sm:px-0" role="group" aria-label="Flavour range">
          {tabs.map((t) => (
            <button key={t.slug} type="button" onClick={() => setRange(t.slug)} aria-pressed={range === t.slug} className={clsx("-mb-px min-h-12 shrink-0 border-b-2 text-[15px] font-semibold transition-colors", range === t.slug ? "border-cta text-ink" : "border-transparent text-ink/60 hover:text-ink")}>{t.name}</button>
          ))}
        </div>
      )}
      <ul className="grid grid-cols-2 gap-x-3.5 gap-y-8 md:grid-cols-3 md:gap-x-5 md:gap-y-12 xl:grid-cols-4">
        {list.map((p) => {
          const v = pickVariant(p, "cup");
          const out = !v || v.stock <= 0;
          return (
            <li key={p._id} className="group">
              <Link href={`/products/${p.slug}`} aria-label={p.name} className={clsx("block", out && "opacity-60")}><StudioTile p={p} /></Link>
              <div className="flex items-center justify-between gap-2.5 pt-3.5">
                <div className="min-w-0">
                  <h3 className="text-[clamp(1.05rem,1.5vw,1.35rem)] leading-[1.15]"><Link href={`/products/${p.slug}`}>{p.name}</Link></h3>
                  {v && <span className="mt-0.5 block text-[14.5px] text-ink/70">{inr(v.price)}</span>}
                </div>
                <button type="button" disabled={out} onClick={() => quickAdd(p)} aria-label={out ? `${p.name} is sold out` : `Add ${p.name} cup to cart`} className="min-h-11 shrink-0 rounded-lg border border-ink/22 px-3.5 text-[14px] font-semibold transition-colors hover:border-cta hover:bg-cta hover:text-oncta disabled:pointer-events-none disabled:border-transparent disabled:px-0 disabled:text-ink/60">{out ? "Sold out" : "Add"}</button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
