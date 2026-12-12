import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { Tape, Wonk, polaroid, lined, h1, h2 } from "@/components/craft";
import { getEvents } from "@/lib/queries";
import { Equipment, ProcessFlow } from "@/components/manufacturing/Equipment";
import { FilmHero } from "@/components/manufacturing/FilmHero";

export const metadata: Metadata = {
  title: "Manufacturing",
  description: "How THE CREAMY CO makes its ice cream in Hyderabad: pasteurization, homogenization, ageing, flavour addition and continuous freezing, then packing and cold storage.",
  alternates: { canonical: "/manufacturing" },
};
export const revalidate = 120;

const STAGES = [
  {
    id: "ingredients",
    t: "Ingredients",
    d: "It starts with the dairy. Organic cream at 35–40%, a recipe built on 100% pure milk, then real fruit pulp or whole dry fruits depending on the flavour.",
    note: "cream first. always.",
  },
  {
    id: "process",
    t: "Preparation",
    d: "The base is mixed to the recipe and pasteurised, one batch at a time, so every batch starts from the same place.",
    note: "same recipe, every batch",
  },
  {
    id: "facility",
    t: "Churning",
    d: "The mix is aged, then churned and frozen in our own facility in Hyderabad. Slow churning keeps it dense and smooth rather than light and airy.",
    note: "dense, not fluffy",
  },
  {
    id: "quality",
    t: "Quality checks",
    d: "Before anything is released, the batch is tasted and checked for flavour, texture and consistency. Clean handling and safe food practice run through every stage.",
    note: "someone tastes it. every time.",
  },
  {
    id: "packaging",
    t: "Packaging",
    d: "Filled and sealed into 100 ml cups, 1 litre family packs and 4 litre bulk boxes, then hardened so it travels well.",
    note: "three sizes, one recipe",
  },
  {
    id: "hygiene",
    t: "Cold storage",
    d: "Held frozen until it's dispatched, then carried cold to homes, events and shops across Hyderabad and Telangana.",
    note: "kept cold till your door",
  },
];

const SHEET: [string, string][] = [
  ["Flavour", "Vanilla"],
  ["Cream", "35–40% organic"],
  ["Base", "100% pure milk"],
  ["Packed as", "100 ml · 1 L · 4 L"],
];

export default async function Manufacturing() {
  const photos = (await getEvents({ category: "Manufacturing" }, 9))
    .flatMap((e) => e.images.map((src) => ({ src, name: e.name })))
    .slice(0, 9);

  return (
    <div className="bg-butter text-ink">
      {/* ---------- film ---------- */}
      <FilmHero />

      {/* ---------- opening ---------- */}
      <section id="process" className="paper relative scroll-mt-20 overflow-hidden pb-20 pt-20 md:pb-28 md:pt-28">
        <div className="container-x grid items-center gap-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
          <div>
            <p className="eyebrow !text-toffee">Manufacturing · Hyderabad</p>
            <h1 className={`mt-5 ${h1}`}>
              Our manufacturing <Wonk>process.</Wonk>
            </h1>
            <p className="mt-6 font-serif text-[clamp(1.25rem,2vw,1.6rem)] font-[400] leading-snug text-ink/85">Precision, quality and care in every batch.</p>
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-ink/72">
              From carefully prepared dairy ingredients to perfectly frozen ice cream, every stage of our manufacturing process is designed
              to deliver consistent quality, rich texture and exceptional taste.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <a href="#equipment" className="pill-dark !px-6 !py-3.5 !text-[14px]">
                See the equipment <ArrowRight size={15} />
              </a>
              <Link href="/wholesale#enquiry" className="text-[14px] font-semibold underline decoration-ink/25 underline-offset-[6px] hover:decoration-ink">
                Need it in bulk?
              </Link>
            </div>
          </div>

          {/* batch sheet */}
          <Reveal className="relative mx-auto w-full max-w-[430px]">
            <div className="relative rotate-[1.8deg] border border-ink/10 bg-surface px-7 pb-8 pt-10 shadow-[0_24px_50px_-24px_rgba(42,30,23,0.5)]" style={lined}>
              <Tape className="-top-3 left-1/2 -translate-x-1/2 rotate-[-4deg]" />
              <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
                <p className="text-[13px] font-extrabold uppercase tracking-[0.18em]">Batch sheet</p>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/50">kitchen copy</p>
              </div>
              <dl className="mt-2">
                {SHEET.map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4 border-b border-dashed border-ink/20 py-2.5">
                    <dt className="text-[12px] font-semibold uppercase tracking-[0.12em] text-ink/55">{k}</dt>
                    <dd className="hand text-[26px] leading-none text-toffee">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 text-[12px] font-semibold uppercase tracking-[0.12em] text-ink/55">Before release</p>
              <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                {["taste", "texture", "consistency"].map((c) => (
                  <li key={c} className="hand flex items-center gap-1.5 text-[24px] leading-none">
                    <svg viewBox="0 0 24 24" className="size-5 text-leaf" aria-hidden>
                      <path d="M4 13 l5 5 L20 5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {c}
                  </li>
                ))}
              </ul>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/cups/vanilla.webp" alt="" className="absolute -bottom-10 -right-8 w-28 rotate-[8deg] drop-shadow-xl sm:-right-14 sm:w-32" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- equipment + flow ---------- */}
      <Equipment />
      <ProcessFlow />

      {/* ---------- the line ---------- */}
      <section id="line" className="scroll-mt-24 py-20 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow !text-toffee">The line</p>
            <h2 className={`mt-4 ${h2}`}>Six stages between a pot of cream and your spoon.</h2>
            <Reveal className="relative mt-10 hidden max-w-[360px] lg:block">
              <figure className={`${polaroid} -rotate-[2deg] pb-12`}>
                <Tape className="-top-3 right-10 rotate-[6deg]" />
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image src="/images/collections-showcase.jpg" alt="Cups and tubs with gold lids beside vanilla pods, cocoa nibs, pistachios, mango and mint" fill sizes="360px" className="object-cover" />
                </div>
                <figcaption className="hand absolute bottom-3 left-4 text-[22px] text-ink/70">off the line, ready to freeze</figcaption>
              </figure>
            </Reveal>
          </div>

          <ol className="relative">
            <span aria-hidden className="absolute bottom-6 left-[1.35rem] top-6 w-px border-l-2 border-dashed border-toffee/30 sm:left-[1.6rem]" />
            {STAGES.map((s, i) => (
              <Reveal as="li" key={s.id} delay={0.04} className="relative grid grid-cols-[2.75rem_1fr] gap-5 pb-12 last:pb-0 sm:grid-cols-[3.25rem_1fr] sm:gap-7">
                <span id={s.id} className="scroll-mt-28 relative z-10 grid size-11 place-items-center rounded-full border-2 border-ink bg-butter font-serif text-[18px] font-semibold sm:size-[3.25rem] sm:text-[20px]">
                  {i + 1}
                </span>
                <div className="pt-1.5">
                  <h3 className="font-serif text-[clamp(1.6rem,2.6vw,2.2rem)] font-[440] leading-tight tracking-[-0.02em]">{s.t}</h3>
                  <p className="mt-2 max-w-xl text-[15.5px] leading-relaxed text-ink/70">{s.d}</p>
                  <p className="hand mt-3 -rotate-1 text-[24px] leading-none text-toffee">{s.note}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- what comes off the line ---------- */}
      <section className="tone-fixed bg-[radial-gradient(120%_90%_at_15%_0%,#4a1585_0%,var(--color-violet)_45%,var(--color-violet-deep)_100%)] py-20 text-butter md:py-28">
        <div className="container-x">
          <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
            <div>
              <p className="eyebrow !text-[#e3c79f]">What comes off the line</p>
              <h2 className={`mt-4 ${h2} text-butter`}>
                One recipe, <Wonk className="text-[#e3c79f]">three sizes.</Wonk>
              </h2>
            </div>
            <p className="max-w-md text-[16px] leading-relaxed text-butter/70 lg:justify-self-end">
              Every flavour is packed in all three, so a single cup at home tastes exactly like a scoop from a 4 litre box at a wedding.
            </p>
          </div>

          <div className="mt-16 grid items-end gap-12 sm:grid-cols-3 sm:gap-6">
            {[
              { size: "100 ml cup", for: "one person, one spoon", w: "max-w-[150px]", cup: true },
              { size: "1 litre family tub", for: "the freezer at home", w: "max-w-[250px]", box: "/images/packs/tub-1l.webp", alt: "A 1 litre family tub" },
              { size: "4 litre bulk box", for: "parties, cafés and counters", w: "max-w-[290px]", box: "/images/packs/box-4l.webp", alt: "A 4 litre bulk box" },
            ].map((x, i) => (
              <Reveal key={x.size} delay={i * 0.08} className="text-center">
                <div className={`mx-auto ${x.w}`}>
                  {x.box ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={x.box} alt={x.alt} className="mx-auto w-full drop-shadow-[0_20px_30px_rgba(0,0,0,0.35)]" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src="/images/cups/chocolate.webp" alt="A 100 ml chocolate ice cream cup" className="mx-auto w-full drop-shadow-[0_20px_30px_rgba(0,0,0,0.35)]" />
                  )}
                </div>
                <h3 className="mt-6 font-serif text-[24px] font-[450] text-butter">{x.size}</h3>
                <p className="hand mt-1 text-[24px] leading-none text-[#e3c79f]">{x.for}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- facility photos ---------- */}
      <section className="paper py-20 md:py-28">
        <div className="container-x">
          <div className="max-w-2xl">
            <p className="eyebrow !text-toffee">Inside the facility</p>
            <h2 className={`mt-4 ${h2}`}>Photos from the floor.</h2>
          </div>
          {photos.length ? (
            <div className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {photos.map((x, i) => (
                <Reveal key={x.src} delay={(i % 3) * 0.06}>
                  <figure className={`${polaroid} pb-12 ${["-rotate-[1.5deg]", "rotate-[1deg]", "-rotate-[0.5deg]"][i % 3]}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={x.src} alt={x.name} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                    <figcaption className="hand absolute bottom-3 left-4 right-4 truncate text-[22px] text-ink/70">{x.name}</figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal className="relative mx-auto mt-14 max-w-xl">
              <div className="relative -rotate-[0.8deg] border-2 border-dashed border-ink/25 bg-surface/70 px-8 py-12 text-center">
                <Tape className="-top-3 left-8 -rotate-6" />
                <p className="hand text-[34px] leading-none text-toffee">camera&apos;s on its way in</p>
                <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-ink/65">
                  Real photographs of our kitchen and packing line will be pinned up here as soon as our team adds them.
                </p>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* ---------- close ---------- */}
      <section className="pb-24 md:pb-32">
        <div className="container-x">
          <div className="relative grid overflow-hidden rounded-[28px] bg-paper-deep lg:grid-cols-[1.2fr_0.8fr]">
            <div className="p-8 sm:p-12 lg:p-14">
              <p className="hand text-[30px] leading-none text-toffee">made here, sold everywhere</p>
              <h2 className={`mt-4 ${h2}`}>Want our ice cream in your freezer, your counter or your shop?</h2>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/products" className="pill-dark !px-6 !py-3.5 !text-[14px]">
                  Order for home <ArrowRight size={15} />
                </Link>
                <Link href="/wholesale#enquiry" className="inline-flex items-center gap-2 rounded-full border border-ink/25 px-6 py-3.5 text-[14px] font-semibold transition hover:border-ink">
                  Discuss bulk supply <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
            <div className="relative hidden min-h-[300px] lg:block">
              <Image src="/images/craft-scoops.jpg" alt="A bowl of swirled mango and strawberry ice cream" fill sizes="40vw" className="object-cover" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
