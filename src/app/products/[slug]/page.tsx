import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getProduct, getRating, getReviews } from "@/lib/queries";
import { JsonLd } from "@/lib/jsonld";
import { cupPhoto } from "@/lib/cup-photos";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import { Stars } from "@/components/reviews/Stars";
import { ProductDetail } from "@/components/shop/ProductDetail";
import { RecentlyViewed } from "@/components/shop/RecentlyViewed";
import { ProductCard } from "@/components/shop/ProductCard";
import { SAMPLE_PRODUCTS } from "@/lib/sample-data";
import type { ProductDTO } from "@/lib/types";
import { SITE } from "@/lib/site";

type P = { params: Promise<{ slug: string }>; searchParams: Promise<{ pack?: string }> };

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
    title: `${r.product.name} Ice Cream in Hyderabad`,
    description: `${r.product.shortDescription || `${r.product.name} ice cream by THE CREAMY CO.`} Order 100 ml cups, 1 litre tubs or 4 litre cartons, delivered frozen in Hyderabad.`,
    alternates: { canonical: `/products/${r.product.slug}` },
    openGraph: { images: [r.product.images?.[0] || cupPhoto(r.product) || "/images/packs/tub-1l.webp"] },
    robots: r.product.isPlaceholder ? { index: false } : undefined,
  };
}

export default async function ProductPage({ params, searchParams }: P) {
  const r = await load((await params).slug);
  if (!r) notFound();
  const { product: p, related } = r;
  const real = !p._id.startsWith("sample");
  const [reviews, rating, { pack }] = await Promise.all([real ? getReviews(p._id, 12) : [], real ? getRating(p._id) : null, searchParams]);
  const abs = (u: string) => (u.startsWith("/") ? `${SITE.url}${u}` : u);
  const photos = [...(p.images ?? []), cupPhoto(p), "/images/packs/tub-1l.webp"].filter(Boolean).slice(0, 4) as string[];
  const jsonLd = !p.isPlaceholder && {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.shortDescription || p.description,
    image: photos.map(abs),
    category: "Ice cream",
    ...(rating && {
      aggregateRating: { "@type": "AggregateRating", ratingValue: rating.avg, reviewCount: rating.count },
      review: reviews.slice(0, 5).map((x) => ({ "@type": "Review", author: { "@type": "Person", name: x.name }, datePublished: x.createdAt.slice(0, 10), reviewBody: x.text, reviewRating: { "@type": "Rating", ratingValue: x.rating, bestRating: 5 } })),
    }),
    brand: { "@type": "Brand", name: "THE CREAMY CO" },
    offers: p.variants.filter((v) => v.active !== false).map((v) => ({
      "@type": "Offer",
      name: v.label,
      itemCondition: "https://schema.org/NewCondition",
      sku: v.sku,
      price: v.price,
      priceCurrency: "INR",
      availability: v.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${SITE.url}/products/${p.slug}`,
    })),
  };
  return (
    <section className="bg-cream pb-24 pt-32">
      {jsonLd && <JsonLd data={jsonLd} />}
      <div className="container-x">
        <nav className="mb-8 flex items-center gap-1 text-xs text-navy/50" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-navy">Home</Link><ChevronRight size={12} />
          <Link href="/products" className="hover:text-navy">Products</Link><ChevronRight size={12} />
          <span className="text-navy">{p.name}</span>
        </nav>
        <ProductDetail key={pack} p={p} pack={pack} url={`${SITE.url}/products/${p.slug}`} rating={rating} />
        <section id="reviews" className="mt-24 scroll-mt-28 border-t border-ink/12 pt-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="h2">Customer reviews</h2>
            {rating && <p className="flex items-center gap-3 text-[15px]"><Stars n={rating.avg} size={18} /> <span><b>{rating.avg}</b> from {rating.count} review{rating.count > 1 && "s"}</span></p>}
          </div>
          {reviews.length ? <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{reviews.map((x) => <ReviewCard key={x._id} r={x} showProduct={false} />)}</div> : <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-ink/65">No reviews yet. If you&apos;ve ordered {p.name}, open your delivered order to write the first one.</p>}
        </section>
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
