"use client";
import { MotionConfig, AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { useCart, useToast, useWishlist, session, type CartItem } from "@/lib/store";
import type { ProductDTO } from "@/lib/types";
import { WaProvider } from "./WhatsApp";

/** On load, merge the signed-in customer's saved cart/wishlist with the local (guest) one. */
function SessionSync() {
  useEffect(() => {
    (async () => {
      const me = await fetch("/api/auth/me").then((r) => r.json()).catch(() => null);
      if (!me?.user) return;
      session.authed = true;
      const [c, w] = await Promise.all([
        fetch("/api/cart").then((r) => (r.ok ? r.json() : { items: [] })),
        fetch("/api/wishlist").then((r) => (r.ok ? r.json() : { products: [] })),
      ]);
      const local = useCart.getState().items;
      const serverLines: { productId: string; sku: string; qty: number }[] = c.items || [];
      const missing = serverLines.filter((s) => !local.some((l) => l.productId === s.productId && l.sku === s.sku));
      let merged: CartItem[] = [...local];
      if (missing.length) {
        const { products = [] } = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: [...new Set(missing.map((m) => m.productId))] }),
        }).then((r) => r.json());
        for (const m of missing) {
          const p = (products as ProductDTO[]).find((x) => x._id === m.productId);
          const v = p?.variants.find((x) => x.sku === m.sku);
          if (p && v && v.stock > 0)
            merged.push({ productId: p._id, sku: v.sku, qty: Math.min(m.qty, v.stock), name: p.name, variantLabel: v.label, price: v.price, image: p.images?.[0], accent: p.accent, slug: p.slug, maxStock: v.stock });
        }
      }
      merged = merged.slice(0, 50);
      useCart.getState().replace(merged);
      if (missing.length || local.length)
        fetch("/api/cart", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: merged.map(({ productId, sku, qty }) => ({ productId, sku, qty })) }) });
      const ids = [...new Set([...useWishlist.getState().ids, ...(w.products || [])])];
      useWishlist.getState().set(ids);
      if (ids.length !== (w.products || []).length)
        fetch("/api/wishlist", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ products: ids }) });
    })();
  }, []);
  return null;
}

function Toasts() {
  const toasts = useToast((s) => s.toasts);
  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[90] flex -translate-x-1/2 flex-col items-center gap-2" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            className={`rounded-full px-5 py-3 text-sm font-medium shadow-xl ${t.tone === "warn" ? "bg-cocoa text-oncta" : "bg-navy text-oncta"}`}
          >
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function Providers({ whatsapp, children }: { whatsapp: string; children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <WaProvider value={whatsapp}>{children}</WaProvider>
      <SessionSync />
      <Toasts />
    </MotionConfig>
  );
}
