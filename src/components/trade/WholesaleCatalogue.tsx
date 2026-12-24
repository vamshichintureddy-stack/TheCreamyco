"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import clsx from "clsx";
import type { TradeItem } from "@/lib/trade-shared";
import { StudioTile } from "../studio/Studio";
import { inr } from "@/lib/site";
import { useCart, useToast } from "@/lib/store";
import { useTradeOrder } from "@/lib/trade-store";
import { WaButton } from "../WhatsApp";
import { waWholesale } from "@/lib/wa";
import { Qty } from "./Qty";

export function Stock({ i, className }: { i: Pick<TradeItem, "stock" | "lowStockThreshold">; className?: string }) {
  const [t, c] = i.stock <= 0 ? ["Out of stock", "text-berry"] : i.stock <= i.lowStockThreshold ? [`Only ${i.stock} left`, "text-toffee"] : ["In stock", "text-leaf"];
  return <span className={clsx("inline-flex items-center gap-1.5 text-[13px] font-semibold", c, className)}><span className="size-1.5 rounded-full bg-current" />{t}</span>;
}

/**
 * The 4 litre cartons. Approved accounts see their own price. Everyone else can request the wholesale
 * price, or buy at the normal shop price.
 */
export function WholesaleCatalogue({ items, account, siteUrl, limit }: { items: TradeItem[]; account?: string; siteUrl: string; limit?: number }) {
  const [range, setRange] = useState("");
  const ranges = useMemo(() => [...new Set(items.map((i) => i.range).filter(Boolean))] as string[], [items]);
  const list = items.filter((i) => !range || i.range === range).slice(0, limit ?? items.length);
  if (!items.length) return <p className="rounded-xl border border-ink/10 bg-surface p-10 text-center text-ink/65">The 4 litre cartons will be listed here soon. Please call us for wholesale orders.</p>;
  return (
    <div>
      {!limit && ranges.length > 1 && (
        <div className="no-scrollbar -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
          {["", ...ranges].map((r) => (
            <button key={r} onClick={() => setRange(r)} aria-pressed={range === r} className={clsx("min-h-11 shrink-0 rounded-lg border px-5 text-[14px] font-semibold transition", range === r ? "border-ink bg-ink text-butter" : "border-ink/15 text-ink/70 hover:border-ink/40")}>{r || "All flavours"}</button>
          ))}
        </div>
      )}
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {list.map((i) => <Card key={i.productId + i.sku} i={i} account={account} siteUrl={siteUrl} />)}
      </ul>
    </div>
  );
}

function Card({ i, account, siteUrl }: { i: TradeItem; account?: string; siteUrl: string }) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const add = useCart((s) => s.add);
  const openCart = useCart((s) => s.setOpen);
  const toast = useToast((s) => s.push);
  const trade = useTradeOrder();
  const out = i.stock <= 0;
  const priced = !!account && !!i.price;

  function addToCart() {
    if (account) {
      trade.claim(account);
      const cur = useTradeOrder.getState().lines.find((l) => l.productId === i.productId && l.sku === i.sku)?.qty ?? 0;
      trade.setQty(i.productId, i.sku, Math.min(cur + qty, i.stock));
      toast(`${qty} × ${i.name} added to your bulk order`);
    } else {
      const warn = add({ productId: i.productId, sku: i.sku, qty, name: i.name, variantLabel: `${i.label} (${i.size})`, price: i.retail ?? 0, accent: i.accent, slug: i.slug, maxStock: i.stock });
      toast(warn ?? `${qty} × ${i.name} (${i.size}) added to cart`, warn ? "warn" : "ok");
      openCart(true);
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <li className="group flex flex-col overflow-hidden rounded-xl bg-surface text-ink ">
      <Link href={`/products/${i.slug}?pack=${encodeURIComponent(i.sku)}`} className="block overflow-hidden">
        <StudioTile className="!rounded-none" pack="bulk" photo={i.image.includes("/images/packs/") ? undefined : i.image} alt={`${i.name}, ${i.size} carton`} />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-[22px] font-medium leading-tight"><Link href={`/products/${i.slug}?pack=${encodeURIComponent(i.sku)}`} className="hover:underline hover:underline-offset-4">{i.name}</Link></h3>
          <span className="shrink-0 text-[13px] font-semibold text-ink/60">{i.size}</span>
        </div>
        {i.description && <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-ink/65">{i.description}</p>}
        <div className="mt-4 flex items-end justify-between gap-3">
          {priced ? (
            <p><span className="block text-[12px] font-semibold text-toffee">Your price</span><span className="font-serif text-[26px] font-medium leading-tight tabular-nums">{inr(i.price!)}</span></p>
          ) : (
            <p><span className="block font-serif text-[20px] font-medium leading-tight">Request price</span>{!account && !!i.retail && <span className="text-[12.5px] text-ink/60">Shop price {inr(i.retail)}</span>}</p>
          )}
          <Stock i={i} className="pb-1" />
        </div>
        <div className="mt-auto pt-5">
          <div className="flex flex-wrap items-center gap-2">
            <Qty value={qty} min={1} max={Math.max(1, Math.min(i.stock || 1000, 1000))} onChange={setQty} label={i.name} />
            {(!account || priced) && (
              <button onClick={addToCart} disabled={out} className="btn-primary flex-1 whitespace-nowrap !px-4 !py-3">{added ? <><Check size={16} /> Added</> : <><ShoppingBag size={16} /> {out ? "Out of stock" : "Add to Cart"}</>}</button>
            )}
          </div>
          <WaButton text={waWholesale({ name: i.name, size: i.size, qty, url: `${siteUrl}/products/${i.slug}` })} className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-ink/15 text-[14px] font-semibold transition hover:border-ink/45">WhatsApp Enquiry</WaButton>
        </div>
      </div>
    </li>
  );
}
