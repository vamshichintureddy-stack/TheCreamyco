import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Download, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/EnquiryForm";
import { h2 } from "@/components/craft";
import { WholesaleCatalogue } from "@/components/trade/WholesaleCatalogue";
import { WaButton } from "@/components/WhatsApp";
import { getCatalogues } from "@/lib/queries";
import { getTradeSession, wholesaleItems } from "@/lib/trade";
import { getSettings } from "@/lib/settings";
import { waWholesale } from "@/lib/wa";
import { SITE } from "@/lib/site";
import { StudioHero } from "@/components/studio/Studio";

export const metadata: Metadata = {
  title: "4L Ice Cream Wholesale in Hyderabad",
  description: "4 litre ice cream cartons at wholesale for shops, restaurants, cafés, hotels and distributors in Hyderabad and Telangana. Mix flavours in one bulk order.",
  alternates: { canonical: "/wholesale" },
};
export const dynamic = "force-dynamic"; // approved retailers see their own prices here

const WAYS = [
  { t: "Shops and supermarkets", d: "Register once, then order at your own price from your login.", href: "/retailer-registration", cta: "Register as a retailer" },
  { t: "Distributors", d: "Supply THE CREAMY CO in your city or area.", href: "/become-a-distributor", cta: "Apply to be a distributor" },
  { t: "Restaurants and cafés", d: "Regular supply for your dessert menu or scooping counter.", href: "/wholesale?type=bulk#enquiry", cta: "Ask about supply" },
];

const WHY = [
  ["Made by us", "You deal straight with the people who make it."],
  ["Same recipe, every pack", "35–40% organic cream and a 100% pure milk-based recipe, in a cup or in a 4 litre carton."],
  ["Mix your flavours", "Put as many flavours as you like in one bulk order."],
  ["Delivered frozen", "Supplied across Hyderabad and Telangana."],
];

export default async function Wholesale({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const session = await getTradeSession().catch(() => null);
  const [items, allCats, settings] = await Promise.all([wholesaleItems(session?.account._id), getCatalogues(), getSettings()]);
  const cats = allCats.filter((c) => c.kind === "wholesale" || c.kind === "pricelist");
  const formType = type && ["distributor", "partnership", "wholesale", "bulk", "quote"].includes(type) ? type : "wholesale";
  const min = settings.wholesale.minUnits;

  return (
    <div className="bg-butter text-ink">
      <StudioHero pack="carton" title="4 litre ice cream cartons at wholesale" intro="For shops, restaurants, cafés, hotels and distributors across Hyderabad and Telangana. Made by us and supplied by us.">
        {session ? <Link href="/trade" className="btn-primary">Go to my account</Link> : <Link href="/retailer-registration" className="btn-primary">Get wholesale prices</Link>}
        {!session && <Link href="/trade" className="btn-ghost">Retailer login</Link>}
        <WaButton text={waWholesale()} className="btn-ghost">WhatsApp</WaButton>
        {cats.map((c) => <a key={c._id} href={c.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 px-1 text-[15px] font-semibold underline underline-offset-4"><Download size={16} /> {c.title}</a>)}
      </StudioHero>

      <section id="catalogue" className="scroll-mt-24 py-16 md:py-24">
        <div className="container-x">
          <div className="mb-10 max-w-2xl">
            <h2 className={h2}>{session ? `Your prices, ${session.account.businessName}` : "Choose your flavours"}</h2>
            <p className="mt-4 text-[16.5px] leading-relaxed text-ink/70">
              {session ? <>Add cartons to one bulk order, then <Link href="/trade" className="font-semibold text-ink underline underline-offset-4">review and place it in your account</Link>.</> : <>Wholesale prices are set for each business, so ask us for yours or <Link href="/retailer-registration" className="font-semibold text-ink underline underline-offset-4">register</Link> to see them here. You can also buy any carton now at the shop price.</>}
              {min > 0 && <> A wholesale order starts at {min} carton{min > 1 && "s"}, in any mix of flavours.</>}
            </p>
          </div>
          <WholesaleCatalogue items={items} account={session?.account._id} siteUrl={SITE.url} />
        </div>
      </section>

      <section className="bg-paper-deep py-16 md:py-24">
        <div className="container-x">
          <h2 className={h2}>Work with us</h2>
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {WAYS.map((o) => (
              <li key={o.t}><Link href={o.href} className="group flex h-full flex-col rounded-xl bg-surface p-8 transition-transform duration-300 hover:-translate-y-1.5"><h3 className="text-[24px] font-medium leading-tight">{o.t}</h3><p className="mt-2 text-[15.5px] leading-relaxed text-ink/70">{o.d}</p><span className="mt-auto inline-flex items-center gap-2 pt-7 text-[15px] font-semibold">{o.cta} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></span></Link></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <h2 className={h2}>Why stock THE CREAMY CO</h2>
          <dl className="grid gap-4 sm:grid-cols-2">{WHY.map(([t, d]) => <div key={t} className="rounded-xl bg-surface p-6"><dt className="font-serif text-[22px] font-medium">{t}</dt><dd className="mt-2 text-[15.5px] leading-relaxed text-ink/70">{d}</dd></div>)}</dl>
        </div>
      </section>

      {/* ---------- enquiry ---------- */}
      <section id="enquiry" className="scroll-mt-20 pb-24 md:pb-32">
        <div className="container-x">
        <div className="grid gap-14 rounded-xl bg-surface p-7 text-ink sm:p-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:p-16">
          <div>
            <h2 className={`${h2} text-ink`}>
              Tell us about your business
            </h2>
            <p className="mt-5 max-w-md text-[15.5px] leading-relaxed text-ink/70">
              What you sell, where you are and roughly how much you&apos;d need. Our team will get in touch to talk formats, volumes and
              pricing.
            </p>
            <ul className="mt-10 space-y-3 text-[15px]">
              {[SITE.phone, SITE.phone2].map((p) => (
                <li key={p}>
                  <a href={`tel:+91${p}`} className="inline-flex items-center gap-2.5 font-semibold text-ink hover:text-gold">
                    <Phone size={16} className="text-gold" /> +91 {p}
                  </a>
                </li>
              ))}
              <li>
                <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-2.5 font-semibold text-ink hover:text-gold">
                  <ArrowUpRight size={16} className="text-gold" /> {SITE.email}
                </a>
              </li>
            </ul>
          </div>
          <div className="rounded-xl border border-ink/12 bg-ink/[0.03] p-6 sm:p-10">
            <EnquiryForm dark defaultType={formType} />
          </div>
        </div>
        </div>
      </section>
    </div>
  );
}
