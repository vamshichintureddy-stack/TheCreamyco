import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { BestSellers, ContactBand, DistributorBand, HomeGallery, Process, Restaurants, Reviews, ShopByFlavour, Story, WhyUs, more } from "@/components/home/Sections";
import { WholesaleCatalogue } from "@/components/trade/WholesaleCatalogue";
import { h2 } from "@/components/craft";
import { getBanners, getEvents, getFeatured, getReviews, getTestimonials } from "@/lib/queries";
import { getRanges } from "@/lib/ranges";
import { getSettings } from "@/lib/settings";
import { wholesaleItems } from "@/lib/trade";
import { businessLd } from "@/lib/business-ld";
import { JsonLd } from "@/lib/jsonld";
import { SITE } from "@/lib/site";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getSettings();
  return {
    title: { absolute: seo.title || "THE CREAMY CO | Ice Cream Manufacturer in Hyderabad" },
    description: seo.description || "Ice cream made in Hyderabad with 35–40% organic cream. Order cups and family tubs online, or get 4L wholesale cartons for shops, restaurants and cafés.",
    alternates: { canonical: "/" },
  };
}

export default async function Home() {
  const [{ products }, ranges, banners, cartons, reviews, comments, events, settings] = await Promise.all([getFeatured(60), getRanges(), getBanners(), wholesaleItems(), getReviews(undefined, 6), getTestimonials(), getEvents({ category: { $ne: "Manufacturing" } }, 6), getSettings()]);
  return (
    <div id="home" className="bg-butter text-ink">
      <JsonLd data={businessLd(settings)} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: "THE CREAMY CO", url: SITE.url }} />
      <Hero banners={banners} products={products} />
      <ShopByFlavour products={products} ranges={ranges} />
      <BestSellers products={products} />
      <section id="wholesale-4l" className="relative overflow-hidden bg-paper-deep py-20 text-ink md:py-28">
        <div className="container-x">
          <div className="mb-10 flex flex-col gap-4 md:mb-14 md:flex-row md:items-end md:justify-between md:gap-10">
            <div className="max-w-2xl">
              <h2 className={h2}>4 litre cartons for your business</h2>
              <p className="mt-4 text-[16.5px] leading-relaxed text-ink/70">Mix as many flavours as you like in one order. Ask for your wholesale price, or sign in to see it.</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-x-7">
              <Link href="/wholesale" className={more}>All 4L flavours <ArrowRight size={16} /></Link>
              <Link href="/trade" className={more}>Retailer login</Link>
            </div>
          </div>
          <WholesaleCatalogue items={cartons} siteUrl={SITE.url} limit={4} />
        </div>
      </section>
      <WhyUs />
      <Process />
      <DistributorBand />
      <Restaurants />
      <Reviews reviews={reviews} comments={comments} />
      <Story />
      <HomeGallery events={events} />
      <ContactBand s={settings} />
    </div>
  );
}
