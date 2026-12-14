import { HomeHero } from "@/components/home/HomeHero";
import { AboutStatement } from "@/components/home/AboutStatement";
import { ExploreFlavours } from "@/components/home/ExploreFlavours";
import { DeliveryUpdate } from "@/components/home/DeliveryUpdate";
// FlavourFinder is kept in components/home in case it comes back.
import { FaqPanel } from "@/components/home/FaqPanel";
import { Testimonials } from "@/components/home/Testimonials";
import { getFeatured, getTestimonials } from "@/lib/queries";
import { getSettings } from "@/lib/settings";

export const revalidate = 60;

export default async function Home() {
  const [{ products }, testimonials, settings] = await Promise.all([getFeatured(40), getTestimonials(), getSettings()]);

  return (
    <div id="home" className="bg-butter text-ink">
      <HomeHero products={products} />
      <AboutStatement />
      <ExploreFlavours products={products} />
      <DeliveryUpdate pricing={settings.delivery.pricing} openTime={settings.delivery.openTime} closeTime={settings.delivery.closeTime} acceptingOrders={settings.delivery.acceptingOrders && !settings.delivery.paused} />
      <FaqPanel whatsapp={settings.company.whatsapp} instagram={settings.social.instagram} facebook={settings.social.facebook} />
      <Testimonials items={testimonials} />
    </div>
  );
}
