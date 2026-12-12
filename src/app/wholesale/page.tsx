import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Download, Phone } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Tape, Wonk, polaroid, h1, h2 } from "@/components/craft";
import { getCatalogues } from "@/lib/queries";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Wholesale & Distribution",
  description: "Wholesale ice cream supply, bulk orders and distributor opportunities with THE CREAMY CO, Hyderabad.",
  alternates: { canonical: "/wholesale" },
};
export const revalidate = 120;

const FORMATS = [
  { pack: "100 ml cup", code: "CUP", good: "Retail freezers, counters, events with individual servings" },
  { pack: "1 litre family pack", code: "1 L", good: "Supermarkets and stores selling for home" },
  { pack: "4 litre bulk tub", code: "4 L", good: "Restaurants, cafés, hotels and caterers who scoop" },
];

const OFFER = [
  { t: "Wholesale supply", d: "Regular supply of cups, family packs and tubs for resale.", href: "/wholesale?type=wholesale#enquiry", cta: "Enquire" },
  { t: "Bulk orders", d: "Large-format packs for kitchens, events and institutions.", href: "/products?category=bulk", cta: "Shop bulk packs" },
  { t: "Retail partnerships", d: "Stock our range in your store or supermarket.", href: "/wholesale?type=partnership#enquiry", cta: "Enquire" },
  { t: "Distribution", d: "Partner with us to distribute in your region.", href: "/wholesale?type=distributor#enquiry", cta: "Enquire" },
  { t: "Restaurant & café supply", d: "Dessert-menu ice cream in formats that suit your kitchen.", href: "/wholesale?type=bulk#enquiry", cta: "Enquire" },
  { t: "Something else", d: "Tell us what you need and we'll see what we can do.", href: "/wholesale?type=quote#enquiry", cta: "Ask us" },
];

const WHO = ["Retail stores", "Supermarkets", "Restaurants", "Cafés", "Hotels", "Distributors", "Event organisers"];

const WHY: [string, string][] = [
  ["We make it", "Every pack comes from our own facility in Hyderabad, so supply and recipe stay in our hands."],
  ["Same recipe, every pack", "35–40% organic cream and a 100% pure milk-based recipe, whether it's a cup or a 4 litre tub."],
  ["Three ranges", "Classic, Dry Fruits and Natural Fruits, so there's something for every kind of customer."],
  ["Delivered cold", "Supplied frozen across Hyderabad and Telangana."],
];

export default async function Wholesale({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const cats = (await getCatalogues()).filter((c) => c.kind === "wholesale" || c.kind === "pricelist");
  const formType = type && ["distributor", "partnership", "wholesale", "bulk", "quote"].includes(type) ? type : "wholesale";

  return (
    <div className="bg-butter text-ink">
      {/* ---------- opening ---------- */}
      <section className="paper relative overflow-hidden pb-20 pt-32 md:pb-28 md:pt-40">
        <div className="container-x grid items-center gap-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div>
            <p className="eyebrow !text-toffee">Wholesale &amp; distribution</p>
            <h1 className={`mt-5 ${h1}`}>
              Put our ice cream <Wonk>in your freezer.</Wonk>
            </h1>
            <p className="mt-8 max-w-xl text-[17px] leading-relaxed text-ink/75">
              For shops, supermarkets, restaurants, cafés, hotels and distributors across Hyderabad and Telangana. Made by us, supplied
              by us, in the pack sizes your customers actually buy.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a href="#enquiry" className="pill-dark !px-6 !py-3.5 !text-[14px]">
                Become a stockist <ArrowRight size={15} />
              </a>
              {cats.map((c) => (
                <a key={c._id} href={c.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-ink/25 px-5 py-3.5 text-[14px] font-semibold transition hover:border-ink">
                  <Download size={15} /> {c.title}
                </a>
              ))}
            </div>
          </div>

          {/* trade sheet */}
          <Reveal className="relative mx-auto w-full max-w-[500px]">
            <div className="relative -rotate-[1.2deg] border-2 border-ink bg-surface p-6 shadow-[0_24px_50px_-26px_rgba(42,30,23,0.5)] sm:p-8">
              <Tape className="-top-3 right-10 rotate-[5deg]" />
              <div className="flex items-baseline justify-between border-b-[6px] border-ink pb-2">
                <p className="text-[20px] font-extrabold uppercase tracking-tight">Trade formats</p>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/55">every flavour</p>
              </div>
              <ul className="divide-y divide-ink/20">
                {FORMATS.map((f) => (
                  <li key={f.code} className="grid grid-cols-[3.5rem_1fr] items-baseline gap-4 py-4">
                    <span className="font-serif text-[22px] font-semibold">{f.code}</span>
                    <span>
                      <span className="block text-[15px] font-bold">{f.pack}</span>
                      <span className="mt-0.5 block text-[13.5px] leading-snug text-ink/65">{f.good}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 border-t-[3px] border-ink pt-3 text-[13px] font-semibold text-ink/70">Trade pricing shared when you enquire.</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/cups/butterscotch.webp" alt="" className="absolute -bottom-12 -right-4 w-24 rotate-[10deg] drop-shadow-xl sm:-right-12 sm:w-28" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- who ---------- */}
      <section className="border-y border-ink/10 bg-paper-deep py-10">
        <div className="container-x flex flex-wrap items-baseline gap-x-6 gap-y-3">
          <p className="hand text-[28px] leading-none text-toffee">we supply</p>
          {WHO.map((w, i) => (
            <span key={w} className="font-serif text-[clamp(1.25rem,2.2vw,1.75rem)] font-[430] tracking-[-0.01em]">
              {w}
              {i < WHO.length - 1 && <span className="ml-6 text-toffee/50">·</span>}
            </span>
          ))}
        </div>
      </section>

      {/* ---------- ways to work together ---------- */}
      <section className="py-20 md:py-28">
        <div className="container-x">
          <div className="max-w-2xl">
            <p className="eyebrow !text-toffee">Ways to work together</p>
            <h2 className={`mt-4 ${h2}`}>Pick the one that sounds like you.</h2>
          </div>
          <ol className="mt-14 grid gap-px overflow-hidden border border-ink/15 bg-ink/15 md:grid-cols-2 lg:grid-cols-3">
            {OFFER.map((o, i) => (
              <Reveal as="li" key={o.t} delay={(i % 3) * 0.05} className="bg-butter">
                <Link href={o.href} scroll className="group flex h-full flex-col p-7 transition-colors hover:bg-surface sm:p-9">
                  <span className="font-serif text-[15px] italic text-toffee">0{i + 1}</span>
                  <h3 className="mt-3 font-serif text-[clamp(1.5rem,2.2vw,1.9rem)] font-[440] leading-tight tracking-[-0.015em]">{o.t}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink/65">{o.d}</p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-6 text-[14px] font-semibold">
                    {o.cta} <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- why stock us ---------- */}
      <section className="paper pb-20 md:pb-28">
        <div className="container-x grid items-center gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
          <Reveal className="relative order-2 lg:order-1">
            <figure className={`${polaroid} -rotate-[1.5deg] pb-14`}>
              <Tape className="-top-3 left-12 -rotate-3" />
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image src="/images/collections-showcase.jpg" alt="THE CREAMY CO cups and tubs with gold lids" fill sizes="(min-width:1024px) 560px, 92vw" className="object-cover" />
              </div>
              <figcaption className="hand absolute bottom-3 left-5 text-[24px] text-ink/70">the range, ready to stock</figcaption>
            </figure>
          </Reveal>
          <div className="order-1 lg:order-2">
            <p className="eyebrow !text-toffee">Why stock us</p>
            <h2 className={`mt-4 ${h2}`}>Your customers will notice the cream.</h2>
            <dl className="mt-10">
              {WHY.map(([t, d]) => (
                <div key={t} className="grid gap-1 border-t border-ink/15 py-5 last:border-b sm:grid-cols-[12rem_1fr] sm:gap-8">
                  <dt className="font-serif text-[20px] font-[450]">{t}</dt>
                  <dd className="text-[15px] leading-relaxed text-ink/65">{d}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ---------- enquiry ---------- */}
      <section id="enquiry" className="scroll-mt-20 pb-24 md:pb-32">
        <div className="container-x">
        <div className="tone-fixed grid gap-14 rounded-[28px] bg-ink p-7 text-butter sm:p-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:p-16">
          <div>
            <p className="eyebrow !text-[#e3c79f]">Business enquiry</p>
            <h2 className={`mt-4 ${h2} text-butter`}>
              Tell us about <Wonk className="text-[#e3c79f]">your business.</Wonk>
            </h2>
            <p className="mt-5 max-w-md text-[15.5px] leading-relaxed text-butter/70">
              What you sell, where you are and roughly how much you&apos;d need. Our team will get in touch to talk formats, volumes and
              pricing.
            </p>
            <ul className="mt-10 space-y-3 text-[15px]">
              {[SITE.phone, SITE.phone2].map((p) => (
                <li key={p}>
                  <a href={`tel:+91${p}`} className="inline-flex items-center gap-2.5 font-semibold text-butter hover:text-[#e3c79f]">
                    <Phone size={16} className="text-[#e3c79f]" /> +91 {p}
                  </a>
                </li>
              ))}
              <li>
                <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-2.5 font-semibold text-butter hover:text-[#e3c79f]">
                  <ArrowUpRight size={16} className="text-[#e3c79f]" /> {SITE.email}
                </a>
              </li>
            </ul>
          </div>
          <div className="rounded-[24px] border border-butter/12 bg-butter/[0.03] p-6 sm:p-10">
            <EnquiryForm dark defaultType={formType} />
          </div>
        </div>
        </div>
      </section>
    </div>
  );
}
