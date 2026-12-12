"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cupPhoto } from "@/lib/cup-photos";

const KEY = "tcc-recently-viewed";
type Seen = { slug: string; name: string };

/** Remembers this flavour and shows the others the visitor looked at recently (stored in this browser only). */
export function RecentlyViewed({ slug, name }: { slug: string; name: string }) {
  const [items, setItems] = useState<Seen[]>([]);
  useEffect(() => {
    let list: Seen[] = [];
    try { list = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch {}
    setItems(list.filter((x) => x.slug !== slug).slice(0, 6));
    try { localStorage.setItem(KEY, JSON.stringify([{ slug, name }, ...list.filter((x) => x.slug !== slug)].slice(0, 10))); } catch {}
  }, [slug, name]);
  if (!items.length) return null;
  return (
    <div className="mt-24">
      <div className="flex items-end justify-between gap-4">
        <h2 className="font-serif text-[clamp(1.6rem,2.6vw,2.2rem)] tracking-[-0.02em]">Recently viewed</h2>
        <button type="button" onClick={() => { try { localStorage.setItem(KEY, JSON.stringify([{ slug, name }])); } catch {} setItems([]); }} className="text-[13px] font-semibold text-ink/50 hover:text-ink">Clear</button>
      </div>
      <ul className="no-scrollbar mt-6 flex gap-3 overflow-x-auto pb-2">
        {items.map((x) => {
          const src = cupPhoto(x);
          return (
            <li key={x.slug} className="shrink-0">
              <Link href={`/products/${x.slug}`} className="group flex w-36 flex-col items-center rounded-2xl border border-ink/10 bg-card p-3 text-center transition hover:-translate-y-0.5 hover:border-ink/30">
                <span className="grid size-24 place-items-center rounded-xl bg-ivory">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {src && <img src={src} alt="" className="h-20 w-20 object-contain transition-transform duration-300 group-hover:scale-110" />}
                </span>
                <span className="mt-2 text-[14px] font-semibold leading-tight">{x.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
