"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { useWishlist } from "@/lib/store";
import { ProductCard } from "@/components/shop/ProductCard";
import type { ProductDTO } from "@/lib/types";
import { SAMPLE_PRODUCTS } from "@/lib/sample-data";

const SAMPLES = SAMPLE_PRODUCTS.map((p, i) => ({ ...p, _id: `sample${i}` }) as unknown as ProductDTO);

export default function WishlistPage() {
  const ids = useWishlist((s) => s.ids);
  const [products, setProducts] = useState<ProductDTO[] | null>(null);
  useEffect(() => {
    const real = ids.filter((id) => /^[a-f\d]{24}$/i.test(id));
    const samples = SAMPLES.filter((p) => ids.includes(p._id));
    if (!real.length) return setProducts(samples);
    fetch("/api/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: real }) })
      .then((r) => r.json())
      .then((j) => setProducts([...(j.products ?? []), ...samples]))
      .catch(() => setProducts(samples));
  }, [ids]);
  return (
    <section className="container-x min-h-screen pb-24 pt-32">
      <h1 className="display !text-5xl md:!text-6xl">Wishlist</h1>
      <p className="lede mt-3">Saved for later. Tap <b>Add to Cart</b> on any item to move it into your cart.</p>
      {products === null ? null : products.length ? (
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{products.map((p, i) => <ProductCard key={p._id} p={p} index={i} moveFromWishlist />)}</div>
      ) : (
        <div className="mt-16 grid place-items-center rounded-xl bg-ivory py-24 text-center">
          <Heart size={40} strokeWidth={1.2} className="text-strawberry" />
          <p className="mt-4 font-serif text-3xl">Nothing saved yet.</p>
          <Link href="/products" className="btn-primary mt-8">Find a favourite</Link>
        </div>
      )}
    </section>
  );
}
