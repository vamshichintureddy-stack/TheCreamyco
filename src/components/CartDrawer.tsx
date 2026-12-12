"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { X, ArrowRight } from "lucide-react";
import { useEffect } from "react";
import { useCart } from "@/lib/store";
import { inr } from "@/lib/site";
import { PincodeCheck } from "./shop/PincodeCheck";
import { ItemThumb } from "./shop/ItemThumb";
import { QtyStepper, FreeDeliveryBar, Suggestions } from "./shop/CartBits";

export function CartDrawer() {
  const { items, open, setOpen, setQty, remove } = useCart();
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const totalCount = items.reduce((n, i) => n + i.qty, 0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/45 backdrop-blur-[3px]" onClick={() => setOpen(false)} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Your basket"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 34, stiffness: 320 }}
            className="absolute inset-y-0 right-0 flex w-[min(440px,100vw)] bg-butter flex-col text-ink shadow-[-30px_0_60px_-30px_rgba(42,30,23,0.5)]"
          >
            {/* header */}
            <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
              <div>
                <h2 className="font-serif text-[24px] font-[460] leading-none tracking-[-0.02em]">Your cart</h2>
                <p className="mt-1 text-[12.5px] text-ink/55">{totalCount ? `${totalCount} item${totalCount > 1 ? "s" : ""} · ${inr(subtotal)}` : "Nothing added yet"}</p>
              </div>
              <button onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-full text-ink/60 transition hover:bg-ink/5 hover:text-ink" aria-label="Close cart">
                <X size={20} />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <div className="flex items-end -space-x-4">
                  {["vanilla", "kala-jamun", "mango"].map((c, n) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={c} src={`/images/cups/${c}.webp`} alt="" className={`h-24 w-auto drop-shadow-lg ${["-rotate-6", "z-10 h-28", "rotate-6"][n]}`} />
                  ))}
                </div>
                <p className="mt-6 font-serif text-2xl font-[440]">Your cart is empty</p>
                <p className="mt-2 max-w-xs text-[14px] leading-relaxed text-ink/60">Every flavour comes in a 100 ml cup, a 1 L family tub and a 4 L party tub.</p>
                <Link href="/products" onClick={() => setOpen(false)} className="btn-primary mt-6">
                  Browse flavours <ArrowRight size={15} />
                </Link>
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
                  <div className="rounded-2xl border border-ink/10 bg-card p-3.5">
                    <PincodeCheck compact />
                  </div>
                  <FreeDeliveryBar subtotal={subtotal} />

                  <ul className="divide-y divide-ink/8 rounded-2xl border border-ink/10 bg-card px-3.5">
                    <AnimatePresence initial={false}>
                      {items.map((i) => (
                        <motion.li key={i.productId + i.sku} layout exit={{ opacity: 0, height: 0 }} className="flex items-center gap-3 py-3.5">
                          <ItemThumb slug={i.slug} name={i.name} variantLabel={i.variantLabel} accent={i.accent} image={i.image} className="size-14 !rounded-xl" />
                          <div className="min-w-0 flex-1">
                            <Link href={`/products/${i.slug}`} onClick={() => setOpen(false)} className="block truncate text-[15px] font-semibold hover:text-toffee">{i.name}</Link>
                            <p className="text-[12.5px] text-ink/55">{i.variantLabel} · {inr(i.price)}</p>
                          </div>
                          <div className="flex flex-col items-end gap-1.5">
                            <QtyStepper size="sm" qty={i.qty} max={i.maxStock} name={i.name} onChange={(n) => setQty(i.sku, i.productId, n)} onRemove={() => remove(i.sku, i.productId)} />
                            <span className="text-[13.5px] font-semibold tabular-nums">{inr(i.price * i.qty)}</span>
                          </div>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>

                  <Suggestions />
                </div>

                <div className="border-t border-ink/10 bg-surface px-5 pb-5 pt-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[14px] text-ink/65">Item total</span>
                    <span className="font-serif text-[24px] font-[460] tabular-nums">{inr(subtotal)}</span>
                  </div>
                  <p className="text-[12px] text-ink/50">Delivery fee and coupons are applied at checkout.</p>
                  <Link href="/checkout" onClick={() => setOpen(false)} className="mt-4 flex items-center justify-between rounded-2xl bg-ink px-5 py-3.5 text-butter transition hover:bg-black">
                    <span className="text-left leading-tight"><span className="block text-[15px] font-bold tabular-nums">{inr(subtotal)}</span><span className="text-[11.5px] opacity-70">{totalCount} item{totalCount > 1 ? "s" : ""}</span></span>
                    <span className="inline-flex items-center gap-2 text-[15px] font-semibold">Checkout <ArrowRight size={16} /></span>
                  </Link>
                  <Link href="/cart" onClick={() => setOpen(false)} className="mt-2.5 block text-center text-[13px] font-semibold text-ink/60 hover:text-ink">
                    View full cart
                  </Link>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
