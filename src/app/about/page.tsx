import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { StudioHero, StudioTile } from "@/components/studio/Studio";
import { SITE } from "@/lib/site";
import { COMPLIANCE } from "@/lib/compliance";

export const metadata: Metadata = {
  title: "About Us | Ice Cream Makers in Kukatpally, Hyderabad",
  description: "A small ice cream kitchen in Kukatpally, Hyderabad. How THE CREAMY CO makes every batch, what goes into it, and who we make it for.",
  alternates: { canonical: "/about" },
};

const STEPS = [
  ["Choose", "The dairy, fruit and dry fruits for the batch. Cream comes first: 35–40% organic, every time."],
  ["Mix", "The base is mixed and pasteurised to the recipe, one batch at a time."],
  ["Churn", "Aged, churned and frozen slowly so it turns dense and smooth instead of airy."],
  ["Taste", "Every batch is tasted for flavour, texture and consistency before it leaves."],
  ["Pack", "Sealed by hand into 100 ml cups, 1 litre family packs and 4 litre tubs."],
  ["Keep cold", "Held frozen and carried in cold-chain boxes until it reaches you."],
];

const RANGES = [
  { slug: "vanilla", range: "Classic", note: "The ones everyone grew up on", list: "Vanilla, Butterscotch, Chocolate, Strawberry, Tutti Frutti" },
  { slug: "raj-bhog", range: "Dry Fruits", note: "Full of nuts and raisins", list: "Caramel Nuts, Honeymoon Delight, American Nuts, Raj Bhog, Kaju Kismis, Pista" },
  { slug: "kala-jamun", range: "Natural Fruits", note: "Made with real fruit pulp", list: "Kala Jamun, Seethapal, Chikku, Mango, Black Currant, Tender Coconut" },
];

const VALUES = [
  ["Quality first", "We'd rather make less than make it less good."],
  ["Customer trust", "Earned one order, one event, one delivery at a time."],
  ["Consistency", "The flavour you remember is the flavour you get."],
  ["Something new", "Always trying new flavours, formats and ideas in the kitchen."],
  ["Long partnerships", "Relationships that last beyond a single season."],
];

const FOR_WHOM = [
  { t: "Your freezer at home", d: "Cups and family packs delivered frozen across Hyderabad.", href: "/products" },
  { t: "Weddings, birthdays, office parties", d: "Catering and 4 litre tubs for a crowd.", href: "/catering" },
  { t: "Shops, cafés and distributors", d: "Wholesale supply, made to the same recipe.", href: "/wholesale" },
];

export default function About() {
  return (
    <div className="bg-butter text-ink">
      <StudioHero pack="tub" title="We make ice cream the slow way, in our own kitchen" intro="THE CREAMY CO is a small ice cream maker in Mythri Nagar, Kukatpally. Everything we sell, we make ourselves. Then we pack it, freeze it and bring it to homes, celebrations and shops across Hyderabad and Telangana.">
        <Link href="/products" className="btn-primary">Taste the menu</Link>
        <a href="#kitchen" className="btn-ghost">How a batch is made</a>
      </StudioHero>

      {/* ---------- founder's note ---------- */}
      <section className="relative py-20 md:py-28">
        <div className="container-x">
          <Reveal className="relative mx-auto max-w-3xl">
            <div className="relative border border-ink/10 bg-surface px-7 py-12 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.45)] sm:px-14 md:py-16"
            >
                            <p className="mt-6 font-serif text-[clamp(1.5rem,2.6vw,2.1rem)] font-medium leading-[1.3] tracking-[-0.015em]">
                From a single cup at your door to bulk supply for a shop or a wedding, the aim is the same: ice cream that makes
                the moment a little better. So we make it rich and smooth, with 35–40% organic cream and a recipe built on 100% pure milk,
                and we don&apos;t cut corners to make more of it.
              </p>
              <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
                <div>
                  <p className="hand text-[30px] leading-snug text-toffee">Vamshi Reddy</p>
                  <p className="mt-2 text-[13px] font-semibold text-ink/55">Founder, THE CREAMY CO</p>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/brand/stamp-signature.png" alt="THE CREAMY CO stamp with the founder's signature" className="w-[170px] rounded-md bg-white p-3 sm:w-[220px]" />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- from cream to tub ---------- */}
      <section id="kitchen" className="scroll-mt-24 bg-deep py-20 text-ink md:py-28">
        <div className="container-x">
          <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-end">
            <div>
              <h2 className="text-[clamp(2.1rem,4.4vw,3.8rem)] font-medium leading-[1.02] tracking-[-0.03em] text-ink">
                Six steps. No shortcuts{" "}
                <em className="font-medium text-gold">in between.</em>
              </h2>
            </div>
            <p className="max-w-md text-[16px] leading-relaxed text-ink/70 lg:justify-self-end">
              Every tub goes through the same six steps in our kitchen, a few batches at a time. It&apos;s why the flavour you remember is
              the flavour you get.
            </p>
          </div>

          <ol className="relative mt-16 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-6">
            {STEPS.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 0.06} className="relative border-t border-ink/15 pt-6 lg:border-t-0 lg:pt-8">
                <span className="block text-[24px] font-medium text-gold">{i + 1}.</span>
                <h3 className="mt-3 font-serif text-[22px] font-medium text-ink">{t}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-ink/65">{d}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- what goes in ---------- */}
      <section className="paper py-20 md:py-28">
        <div className="container-x grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <div className="grid grid-cols-2 gap-3.5">
            {["kala-jamun", "raj-bhog", "seethapal", "kaju-kismis"].map((c) => <StudioTile key={c} p={{ slug: c }} alt={`${c.replace("-", " ")} ice cream cup`} />)}
          </div>

          <div>
            <h2 className="text-[clamp(2rem,3.8vw,3.25rem)] font-medium leading-[1.06] tracking-[-0.025em]">
              Read the label. It&apos;s short on purpose.
            </h2>
            <div className="mt-9 border border-ink/15 bg-surface p-6 sm:p-8">
              <div className="flex items-baseline justify-between border-b border-ink/25 pb-4">
                <p className="font-serif text-[24px]">Ingredients</p>
              </div>
              <ul className="divide-y divide-ink/20 text-[15px]">
                <li className="flex justify-between gap-4 py-3"><span className="font-bold">Organic cream</span><span className="text-ink/70">35–40%</span></li>
                <li className="flex justify-between gap-4 py-3"><span className="font-bold">Milk</span><span className="text-ink/70">100% pure, milk-based recipe</span></li>
                <li className="flex justify-between gap-4 py-3"><span className="font-bold">Real fruit pulp</span><span className="text-right text-ink/70">jamun, custard apple, sapota</span></li>
                <li className="flex justify-between gap-4 py-3"><span className="font-bold">Whole dry fruits</span><span className="text-right text-ink/70">cashews, raisins, almonds, pistachios</span></li>
                <li className="flex justify-between gap-4 py-3"><span className="font-bold">Spices</span><span className="text-right text-ink/70">saffron &amp; cardamom, in Raj Bhog</span></li>
              </ul>
              <p className="mt-4 border-t border-ink/25 pt-4 text-[13px] font-semibold text-ink/70">Fruit flavours come from fruit. Never essence.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- ranges ---------- */}
      <section className="py-20 md:py-28">
        <div className="container-x">
          <div className="max-w-2xl">
            <h2 className="text-[clamp(2rem,3.8vw,3.25rem)] font-medium leading-[1.06] tracking-[-0.025em]">
              Every flavour comes in a cup, a family pack and a 4 litre tub.
            </h2>
          </div>
          <ul className="mt-12 grid gap-10 md:grid-cols-3 md:gap-5">
            {RANGES.map((r) => (
              <li key={r.range}>
                <StudioTile p={{ slug: r.slug }} alt={`${r.range} range, ${r.list.split(",")[0]} cup`} />
                <h3 className="mt-5 text-[25px] leading-tight">{r.range}</h3>
                <p className="mt-1 text-[15.5px] text-ink/70">{r.note}</p>
                <p className="mt-3 text-[15px] leading-relaxed text-ink/70">{r.list}</p>
              </li>
            ))}
          </ul>
          <ul className="mt-16 grid grid-cols-3 gap-3 sm:gap-5">
            {([["cup", "100 ml cup", "For one"], ["family", "1 litre family pack", "For the family"], ["bulk", "4 litre carton", "For parties and counters"]] as const).map(([k, t, n]) => (
              <li key={k}>
                <StudioTile p={{ slug: "vanilla" }} pack={k} alt={t} />
                <h3 className="mt-3 text-[clamp(15px,1.8vw,21px)] leading-tight">{t}</h3>
                <p className="mt-1 text-[14px] text-ink/65">{n}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- what we believe ---------- */}
      <section className="bg-paper-deep py-20 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <blockquote className="font-serif text-[clamp(1.8rem,3.2vw,2.75rem)] font-medium leading-[1.15] tracking-[-0.02em]">
              To make ice cream people look forward to, keep it the same every time, and{" "}
              earn the next order.
            </blockquote>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-ink/65">
              And one day, to grow THE CREAMY CO into an ice cream name people trust across India and beyond.
            </p>
          </div>
          <ol>
            {VALUES.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 0.05} className="border-t border-ink/15 py-7 last:border-b">
                <div>
                  <h3 className="font-serif text-[clamp(1.5rem,2.4vw,2rem)] font-medium tracking-[-0.015em]">{t}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-ink/65">{d}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- who we make it for ---------- */}
      <section className="py-20 md:py-28">
        <div className="container-x">
          <h2 className="text-[clamp(2rem,3.8vw,3.25rem)] leading-[1.06]">Who we make it for</h2>
          <ul className="mt-8">
            {FOR_WHOM.map((x) => (
              <li key={x.t} className="border-t border-ink/15 last:border-b">
                <Link href={x.href} className="group grid gap-2 py-8 md:grid-cols-[1.3fr_1fr_auto] md:items-center md:gap-10">
                  <span className="font-serif text-[clamp(1.7rem,3.4vw,3rem)] font-medium leading-[1.05] tracking-[-0.025em] transition-colors group-hover:text-toffee">
                    {x.t}
                  </span>
                  <span className="text-[15px] leading-relaxed text-ink/65">{x.d}</span>
                  <span className="hidden size-12 place-items-center rounded-full border border-ink/20 transition-all group-hover:border-ink group-hover:bg-ink group-hover:text-butter md:grid">
                    <ArrowUpRight size={18} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- licensed & registered ---------- */}
      <section id="licences" className="scroll-mt-24 pb-20 md:pb-28">
        <div className="container-x">
          <div className="max-w-2xl">
            <h2 className="text-[clamp(2rem,3.8vw,3.25rem)] font-medium leading-[1.06] tracking-[-0.025em]">
              Made in a registered kitchen, billed with GST.
            </h2>
            <p className="mt-5 max-w-xl text-[15.5px] leading-relaxed text-ink/65">
              Our kitchen in Kukatpally is registered with the Food Safety and Standards Authority of India, and THE CREAMY CO is a
              GST-registered business in Telangana. Both numbers are printed on every invoice.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <div className="flex flex-col rounded-xl border border-ink/12 bg-surface p-7 shadow-[0_20px_45px_-32px_rgba(0,0,0,0.5)] sm:p-9">
              <div className="flex items-center justify-between gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/fssai-logo.png" alt="FSSAI, Food Safety and Standards Authority of India" width={300} height={148} className="h-14 w-auto rounded-md bg-white px-3 py-1.5 sm:h-16" />
                <span className="rounded-full bg-leaf/15 px-3 py-1 text-[13px] font-bold text-leaf">Active</span>
              </div>
              <p className="mt-7 text-[12px] font-semibold text-ink/55">FSSAI food licence no.</p>
              <p className="mt-1 font-mono text-[clamp(1.4rem,2.6vw,1.9rem)] font-semibold tracking-[0.06em] text-ink">{COMPLIANCE.fssai}</p>
              <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-ink/10 pt-5 text-[14px]">
                <div><dt className="text-ink/50">Business</dt><dd className="font-semibold">{COMPLIANCE.tradeName}</dd></div>
                <div><dt className="text-ink/50">Valid till</dt><dd className="font-semibold">{COMPLIANCE.fssaiValidTill}</dd></div>
                <div className="col-span-2"><dt className="text-ink/50">Premises</dt><dd className="font-semibold">Mythri Nagar, Kukatpally, Hyderabad 500072</dd></div>
              </dl>
            </div>
            <div className="flex flex-col rounded-xl border border-ink/12 bg-surface p-7 shadow-[0_20px_45px_-32px_rgba(0,0,0,0.5)] sm:p-9">
              <div className="flex items-center justify-between gap-4">
                <p className="flex h-14 items-center font-sans text-[28px] font-extrabold tracking-tight text-ink sm:h-16">GST</p>
                <span className="rounded-full bg-leaf/15 px-3 py-1 text-[13px] font-bold text-leaf">Active</span>
              </div>
              <p className="mt-7 text-[12px] font-semibold text-ink/55">GSTIN</p>
              <p className="mt-1 font-mono text-[clamp(1.4rem,2.6vw,1.9rem)] font-semibold tracking-[0.06em] text-ink">{COMPLIANCE.gst}</p>
              <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-ink/10 pt-5 text-[14px]">
                <div><dt className="text-ink/50">Trade name</dt><dd className="font-semibold">{COMPLIANCE.tradeName}</dd></div>
                <div><dt className="text-ink/50">Registered since</dt><dd className="font-semibold">{COMPLIANCE.gstSince}</dd></div>
                <div className="col-span-2"><dt className="text-ink/50">State</dt><dd className="font-semibold">Telangana · Regular taxpayer</dd></div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- come by ---------- */}
      <section className="paper pb-24 md:pb-32">
        <div className="container-x">
          <div className="relative grid overflow-hidden rounded-xl bg-deep text-ink lg:grid-cols-2">
            <div className="relative min-h-[320px] overflow-hidden">
              <StudioTile cover pack="bulk" alt="THE CREAMY CO 4 litre carton" />
            </div>
            <div className="p-8 sm:p-12 lg:p-14">
              <h2 className="text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.05] tracking-[-0.025em] text-ink">
                Our kitchen is in Kukatpally.
              </h2>
              <address className="mt-6 text-[15px] not-italic leading-relaxed text-ink/70">
                {SITE.addressLines.map((l) => (
                  <span key={l} className="block">{l}</span>
                ))}
              </address>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={SITE.companyMap} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-cta px-5 py-3 text-[14px] font-semibold text-oncta transition hover:bg-white">
                  Open in Maps <ArrowUpRight size={15} />
                </a>
                <Link href="/contact" className="inline-flex items-center gap-2 rounded-lg border border-ink/30 px-5 py-3 text-[14px] font-semibold text-ink transition hover:border-ink">
                  Get in touch
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
