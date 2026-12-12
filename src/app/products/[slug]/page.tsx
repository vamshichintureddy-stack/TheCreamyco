import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getProduct } from "@/lib/queries";
import { ProductDetail } from "@/components/shop/ProductDetail";
import { RecentlyViewed } from "@/components/shop/RecentlyViewed";
import { ProductCard } from "@/components/shop/ProductCard";
import { SAMPLE_PRODUCTS } from "@/lib/sample-data";
import type { ProductDTO } from "@/lib/types";
import { SITE } from "@/lib/site";

type P = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  const r = await getProduct(slug);
  if (r) return r;
  const i = SAMPLE_PRODUCTS.findIndex((s) => s.slug === slug);
  if (i < 0) return null;
  const all = SAMPLE_PRODUCTS.map((s, k) => ({ ...s, _id: `sample${k}` }) as unknown as ProductDTO);
  return { product: all[i], related: all.filter((_, k) => k !== i).slice(0, 4) };
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const r = await load((await params).slug);
  if (!r) return { title: "Product not found" };
  return {
    title: r.product.name,
    description: r.product.shortDescription || `${r.product.name} ice cream by THE CREAMY CO`,
    alternates: { canonical: `/products/${r.product.slug}` },
    openGraph: r.product.images?.[0] ? { images: [r.product.images[0]] } : undefined,
    robots: r.product.isPlaceholder ? { index: false } : undefined,
  };
}

export default async function ProductPage({ params }: P) {
  const r = await load((await params).slug);
  if (!r) notFound();
  const { product: p, related } = r;
  const jsonLd = !p.isPlaceholder && {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.shortDescription || p.description,
    image: p.images,
    brand: { "@type": "Brand", name: "THE CREAMY CO" },
    offers: p.variants.map((v) => ({
      "@type": "Offer",
      sku: v.sku,
      price: v.price,
      priceCurrency: "INR",
      availability: v.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${SITE.url}/products/${p.slug}`,
    })),
  };
  return (
    <section className="bg-cream pb-24 pt-32">
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
      <div className="container-x">
        <nav className="mb-8 flex items-center gap-1 text-xs text-navy/50" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-navy">Home</Link><ChevronRight size={12} />
          <Link href="/products" className="hover:text-navy">Products</Link><ChevronRight size={12} />
          <span className="text-navy">{p.name}</span>
        </nav>
        <ProductDetail p={p} />
        {related.length > 0 && (
          <div className="mt-28">
            <h2 className="h2">You may also like</h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((x, i) => <ProductCard key={x._id} p={x} index={i} />)}
            </div>
          </div>
        )}
        <RecentlyViewed slug={p.slug} name={p.name} />
      </div>
    </section>
  );
}
