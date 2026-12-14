import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { BOX_4L, TUB_1L } from "@/lib/cup-photos";
import { flavourTheme } from "@/lib/flavour-theme";
import { SITE } from "@/lib/site";
import { COMPLIANCE } from "@/lib/compliance";

export const metadata: Metadata = {
  title: "About Us",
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
  { slug: "vanilla", range: "Classic", note: "the ones everyone grew up on", list: "Vanilla, Butterscotch, Chocolate, Strawberry" },
  { slug: "raj-bhog", range: "Dry Fruits", note: "for the ones who pick out the nuts", list: "Caramel Nuts, Honeymoon Delight, American Nuts, Raj Bhog, Kaju Kismis" },
  { slug: "kala-jamun", range: "Natural Fruits", note: "real pulp, nothing pretending", list: "Kala Jamun, Seethapal, Chikku" },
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

function Tape({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`absolute h-7 w-24 bg-[#e9dcc0]/85 shadow-[0_1px_2px_rgba(42,30,23,0.15)] ${className}`} />;
}

export default function About() {
  return (
    <div className="bg-butter text-ink">
      {/* ---------- opening ---------- */}
      <section className="paper relative overflow-hidden pb-20 pt-32 md:pb-28 md:pt-40">
        <div className="container-x grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10">
          <div>
            <p className="eyebrow !text-toffee">About us · Kukatpally, Hyderabad</p>
            <h1 className="mt-5 text-[clamp(2.7rem,6vw,5.4rem)] font-[430] leading-[0.98] tracking-[-0.035em]">
              We make ice cream{" "}
              <em className="font-[360] text-toffee" style={{ fontVariationSettings: '"SOFT" 100, "WONK" 1' }}>
                the slow way,
              </em>{" "}
              in our own kitchen.
            </h1>
            <p className="mt-8 max-w-xl text-[17px] leading-relaxed text-ink/75">
              THE CREAMY CO is a small ice cream maker in Mythri Nagar, Kukatpally. Everything we sell, we make ourselves, which means
              we decide what goes into it and how it&apos;s made. Then we pack it, freeze it and bring it to homes, celebrations and
              shops across Hyderabad and Telangana.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link href="/products" className="pill-dark !px-6 !py-3.5 !text-[14px]">
                Taste the menu <ArrowRight size={15} />
              </Link>
              <a href="#kitchen" className="text-[14px] font-semibold underline decoration-ink/25 underline-offset-[6px] hover:decoration-ink">
                How a batch is made
              </a>
            </div>
          </div>

          <Reveal className="relative mx-auto w-full max-w-[460px]">
            <figure className="relative rotate-[2.5deg] bg-surface p-3 pb-16 shadow-[0_1px_2px_rgba(42,30,23,0.12),0_24px_50px_-20px_rgba(42,30,23,0.45)]">
              <Tape className="-top-3 left-1/2 -translate-x-1/2 -rotate-3" />
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image src="/images/hero-creamy.jpg" alt="Vanilla, pistachio and chocolate scoops stacked in a waffle cone" fill priority sizes="(min-width:1024px) 460px, 90vw" className="object-cover object-center" />
              </div>
              <figcaption className="hand absolute bottom-4 left-5 right-5 text-[26px] leading-none text-ink/75">vanilla, pistachio, chocolate</figcaption>
            </figure>
            <p className="hand absolute -left-2 -top-10 -rotate-6 text-[26px] leading-tight text-toffee sm:-left-14 sm:top-10">
              35–40% cream.
              <br />
              we checked.
              <svg viewBox="0 0 80 40" className="ml-10 mt-1 h-8 w-16 -scale-x-100 text-toffee" aria-hidden>
                <path d="M70 4 C60 22 40 30 12 30 M12 30 l10 -9 M12 30 l12 6" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" />
              </svg>
            </p>
          </Reveal>
        </div>
      </section>

      {/* ---------- founder's note ---------- */}
      <section className="relative py-20 md:py-28">
        <div className="container-x">
          <Reveal className="relative mx-auto max-w-3xl">
            <div className="relative -rotate-[0.6deg] border border-ink/10 bg-surface px-7 py-12 shadow-[0_20px_50px_-30px_rgba(42,30,23,0.45)] sm:px-14 md:py-16"
              style={{ backgroundImage: "repeating-linear-gradient(to bottom, transparent 0, transparent 35px, rgba(138,90,59,0.10) 35px, rgba(138,90,59,0.10) 36px)" }}
            >
              <Tape className="-top-3 left-10 rotate-[-8deg]" />
              <Tape className="-top-3 right-10 rotate-[6deg]" />
              <p className="eyebrow !text-toffee">A note from the kitchen</p>
              <p className="mt-6 font-serif text-[clamp(1.5rem,2.6vw,2.1rem)] font-[400] leading-[1.3] tracking-[-0.015em]">
                From a single cup at your door to bulk supply for a shop or a wedding, the aim is the same: ice cream that makes
                the moment a little better. So we make it rich and smooth, with 35–40% organic cream and a recipe built on 100% pure milk,
                and we don&apos;t cut corners to make more of it.
              </p>
              <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
                <div>
                  <p className="hand text-[40px] leading-none text-toffee">Vamshi Reddy</p>
                  <p className="mt-2 text-[13px] font-semibold uppercase tracking-[0.16em] text-ink/55">Founder, THE CREAMY CO</p>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/brand/stamp-signature.png" alt="THE CREAMY CO stamp with the founder's signature" className="w-[170px] -rotate-[4deg] mix-blend-multiply sm:w-[220px]" />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- from cream to tub ---------- */}
      <section id="kitchen" className="tone-fixed scroll-mt-24 bg-ink py-20 text-butter md:py-28">
        <div className="container-x">
          <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-end">
            <div>
              <p className="eyebrow !text-[#e3c79f]">From cream to tub</p>
              <h2 className="mt-4 text-[clamp(2.1rem,4.4vw,3.8rem)] font-[420] leading-[1.02] tracking-[-0.03em] text-butter">
                Six steps. No shortcuts{" "}
                <em className="font-[360] text-[#e3c79f]" style={{ fontVariationSettings: '"SOFT" 100, "WONK" 1' }}>in between.</em>
              </h2>
            </div>
            <p className="max-w-md text-[16px] leading-relaxed text-butter/70 lg:justify-self-end">
              Every tub goes through the same six steps in our kitchen, a few batches at a time. It&apos;s why the flavour you remember is
              the flavour you get.
            </p>
          </div>

          <ol className="relative mt-16 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-6">
            <svg className="pointer-events-none absolute -top-6 left-0 hidden h-12 w-full lg:block" viewBox="0 0 1000 48" preserveAspectRatio="none" aria-hidden>
              <path d="M10 30 C 120 6, 220 44, 340 24 S 560 8, 680 28 S 880 40, 990 18" fill="none" stroke="#e3c79f" strokeOpacity=".45" strokeWidth="2" strokeDasharray="6 8" />
            </svg>
            {STEPS.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 0.06} className="relative border-t border-butter/15 pt-6 lg:border-t-0 lg:pt-8">
                <span className="hand block text-[44px] leading-none text-[#e3c79f]">{i + 1}.</span>
                <h3 className="mt-3 font-serif text-[22px] font-[450] text-butter">{t}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-butter/65">{d}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- what goes in ---------- */}
      <section className="paper py-20 md:py-28">
        <div className="container-x grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <Reveal className="relative">
            <figure className="relative -rotate-[1.5deg] bg-surface p-3 pb-14 shadow-[0_1px_2px_rgba(42,30,23,0.12),0_24px_50px_-22px_rgba(42,30,23,0.4)]">
              <Tape className="-top-3 right-12 rotate-[5deg]" />
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image src="/images/collections-showcase.jpg" alt="Cups and tubs with gold lids beside vanilla pods, cocoa nibs, pistachios, mango and mint" fill sizes="(min-width:1024px) 600px, 92vw" className="object-cover" />
              </div>
              <figcaption className="hand absolute bottom-3 left-5 text-[24px] text-ink/70">cups, family packs &amp; party tubs</figcaption>
            </figure>
          </Reveal>

          <div>
            <p className="eyebrow !text-toffee">What goes in</p>
            <h2 className="mt-4 text-[clamp(2rem,3.8vw,3.25rem)] font-[440] leading-[1.06] tracking-[-0.025em]">
              Read the label. It&apos;s short on purpose.
            </h2>
            <div className="mt-9 border-2 border-ink p-6 sm:p-8">
              <div className="flex items-baseline justify-between border-b-[6px] border-ink pb-2">
                <p className="font-sans text-[22px] font-extrabold uppercase tracking-tight">Ingredients</p>
                <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-ink/60">per batch</p>
              </div>
              <ul className="divide-y divide-ink/20 text-[15px]">
                <li className="flex justify-between gap-4 py-3"><span className="font-bold">Organic cream</span><span className="text-ink/70">35–40%</span></li>
                <li className="flex justify-between gap-4 py-3"><span className="font-bold">Milk</span><span className="text-ink/70">100% pure, milk-based recipe</span></li>
                <li className="flex justify-between gap-4 py-3"><span className="font-bold">Real fruit pulp</span><span className="text-right text-ink/70">jamun, custard apple, sapota</span></li>
                <li className="flex justify-between gap-4 py-3"><span className="font-bold">Whole dry fruits</span><span className="text-right text-ink/70">cashews, raisins, almonds, pistachios</span></li>
                <li className="flex justify-between gap-4 py-3"><span className="font-bold">Spices</span><span className="text-right text-ink/70">saffron &amp; cardamom, in Raj Bhog</span></li>
              </ul>
              <p className="mt-4 border-t-[3px] border-ink pt-3 text-[13px] font-semibold text-ink/70">Fruit flavours come from fruit. Never essence.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- ranges ---------- */}
      <section className="py-20 md:py-28">
        <div className="container-x">
          <div className="max-w-2xl">
            <p className="eyebrow !text-toffee">Twelve flavours, three families</p>
            <h2 className="mt-4 text-[clamp(2rem,3.8vw,3.25rem)] font-[440] leading-[1.06] tracking-[-0.025em]">
              Every flavour comes in a cup, a family pack and a 4 litre tub.
            </h2>
          </div>
          <div className="mt-14 grid gap-12 md:grid-cols-3 md:gap-8">
            {RANGES.map((r, i) => {
              const theme = flavourTheme(r.slug, undefined, i);
              return (
                <Reveal key={r.range} delay={i * 0.08} className="text-center">
                  <div className="relative mx-auto max-w-[280px]">
                    <div className="absolute inset-x-[6%] bottom-[4%] top-[14%] rounded-[48%_52%_46%_54%/55%_50%_50%_45%]" style={{ background: theme.bg }} aria-hidden />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/images/cups/${r.slug}.webp`} alt={`${r.range} range, ${r.list.split(",")[0]} cup`} loading="lazy" className="relative mx-auto aspect-square w-[86%] object-contain drop-shadow-[0_18px_22px_rgba(42,30,23,0.28)]" />
                  </div>
                  <p className="hand mt-2 text-[26px] leading-none text-toffee">{r.note}</p>
                  <h3 className="mt-3 font-serif text-[26px] font-[450]">{r.range}</h3>
                  <p className="mx-auto mt-2 max-w-[260px] text-[14.5px] leading-relaxed text-ink/65">{r.list}</p>
                </Reveal>
              );
            })}
          </div>
          <div className="mt-16 grid grid-cols-3 items-end gap-4 rounded-[30px] bg-paper-deep/70 px-4 py-8 sm:gap-8 sm:px-10">
            {[
              { src: "/images/cups/vanilla.webp", t: "100 ml cup", n: "one person, one spoon", w: "w-[62%]" },
              { src: TUB_1L, t: "1 litre family pack", n: "the freezer at home", w: "w-[88%]" },
              { src: BOX_4L, t: "4 litre bulk box", n: "parties and counters", w: "w-[84%]" },
            ].map((x) => (
              <figure key={x.t} className="text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={x.src} alt={x.t} loading="lazy" className={`mx-auto aspect-square object-contain drop-shadow-[0_14px_18px_rgba(42,30,23,0.25)] ${x.w}`} />
                <figcaption className="mt-3 font-serif text-[clamp(15px,1.8vw,21px)] font-[450] leading-tight">{x.t}</figcaption>
                <p className="hand text-[clamp(16px,1.8vw,22px)] leading-none text-toffee">{x.n}</p>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- what we believe ---------- */}
      <section className="bg-paper-deep py-20 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow !text-toffee">What we believe</p>
            <blockquote className="mt-5 font-serif text-[clamp(1.8rem,3.2vw,2.75rem)] font-[400] leading-[1.15] tracking-[-0.02em]">
              To make ice cream people look forward to, keep it the same every time, and{" "}
              <em className="text-toffee" style={{ fontVariationSettings: '"SOFT" 100, "WONK" 1' }}>earn the next order.</em>
            </blockquote>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-ink/65">
              And one day, to grow THE CREAMY CO into an ice cream name people trust across India and beyond.
            </p>
          </div>
          <ol>
            {VALUES.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 0.05} className="grid grid-cols-[3.5rem_1fr] items-baseline gap-4 border-t border-ink/15 py-7 last:border-b">
                <span className="font-serif text-[22px] italic text-toffee">0{i + 1}</span>
                <div>
                  <h3 className="font-serif text-[clamp(1.5rem,2.4vw,2rem)] font-[440] tracking-[-0.015em]">{t}</h3>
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
          <p className="eyebrow !text-toffee">Who we make it for</p>
          <ul className="mt-8">
            {FOR_WHOM.map((x) => (
              <li key={x.t} className="border-t border-ink/15 last:border-b">
                <Link href={x.href} className="group grid gap-2 py-8 md:grid-cols-[1.3fr_1fr_auto] md:items-center md:gap-10">
                  <span className="font-serif text-[clamp(1.7rem,3.4vw,3rem)] font-[430] leading-[1.05] tracking-[-0.025em] transition-colors group-hover:text-toffee">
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
            <p className="eyebrow !text-toffee">Licensed &amp; registered</p>
            <h2 className="mt-4 text-[clamp(2rem,3.8vw,3.25rem)] font-[440] leading-[1.06] tracking-[-0.025em]">
              Made in a registered kitchen, billed with GST.
            </h2>
            <p className="mt-5 max-w-xl text-[15.5px] leading-relaxed text-ink/65">
              Our kitchen in Kukatpally is registered with the Food Safety and Standards Authority of India, and THE CREAMY CO is a
              GST-registered business in Telangana. Both numbers are printed on every invoice.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <div className="flex flex-col rounded-[24px] border border-ink/12 bg-surface p-7 shadow-[0_20px_45px_-32px_rgba(42,30,23,0.5)] sm:p-9">
              <div className="flex items-center justify-between gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/fssai-logo.png" alt="FSSAI, Food Safety and Standards Authority of India" width={300} height={148} className="h-14 w-auto sm:h-16" />
                <span className="rounded-full bg-[#e7f3e4] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#2f6b2a]">Active</span>
              </div>
              <p className="mt-7 text-[12px] font-semibold uppercase tracking-[0.16em] text-ink/55">FSSAI food licence no.</p>
              <p className="mt-1 font-mono text-[clamp(1.4rem,2.6vw,1.9rem)] font-semibold tracking-[0.06em] text-ink">{COMPLIANCE.fssai}</p>
              <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-ink/10 pt-5 text-[14px]">
                <div><dt className="text-ink/50">Business</dt><dd className="font-semibold">{COMPLIANCE.tradeName}</dd></div>
                <div><dt className="text-ink/50">Valid till</dt><dd className="font-semibold">{COMPLIANCE.fssaiValidTill}</dd></div>
                <div className="col-span-2"><dt className="text-ink/50">Premises</dt><dd className="font-semibold">Mythri Nagar, Kukatpally, Hyderabad 500072</dd></div>
              </dl>
            </div>
            <div className="flex flex-col rounded-[24px] border border-ink/12 bg-surface p-7 shadow-[0_20px_45px_-32px_rgba(42,30,23,0.5)] sm:p-9">
              <div className="flex items-center justify-between gap-4">
                <p className="flex h-14 items-center font-sans text-[28px] font-extrabold tracking-tight text-ink sm:h-16">GST</p>
                <span className="rounded-full bg-[#e7f3e4] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#2f6b2a]">Active</span>
              </div>
              <p className="mt-7 text-[12px] font-semibold uppercase tracking-[0.16em] text-ink/55">GSTIN</p>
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
          <div className="tone-fixed relative grid overflow-hidden rounded-[28px] bg-ink text-butter lg:grid-cols-2">
            <div className="relative min-h-[280px] lg:min-h-[440px]">
              <Image src="/images/craft-scoops.jpg" alt="A bowl of swirled mango and strawberry ice cream with a brass spoon" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
            </div>
            <div className="p-8 sm:p-12 lg:p-14">
              <p className="hand text-[30px] leading-none text-[#e3c79f]">come say hello</p>
              <h2 className="mt-4 text-[clamp(2rem,3.6vw,3rem)] font-[430] leading-[1.05] tracking-[-0.025em] text-butter">
                Our kitchen is in Kukatpally.
              </h2>
              <address className="mt-6 text-[15px] not-italic leading-relaxed text-butter/70">
                {SITE.addressLines.map((l) => (
                  <span key={l} className="block">{l}</span>
                ))}
              </address>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={SITE.companyMap} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-butter px-5 py-3 text-[14px] font-semibold text-ink transition hover:bg-card">
                  Open in Maps <ArrowUpRight size={15} />
                </a>
                <Link href="/contact" className="inline-flex items-center gap-2 rounded-full border border-butter/30 px-5 py-3 text-[14px] font-semibold text-butter transition hover:border-butter">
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
