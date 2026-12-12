import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Phone } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { EnquiryForm } from "@/components/EnquiryForm";
import { PartyCalculator } from "@/components/PartyCalculator";
import { WhatsApp } from "@/components/Social";
import { Tape, Wonk, Squiggle, polaroid, lined, h1, h2 } from "@/components/craft";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Catering",
  description: "Ice cream catering for weddings, birthdays, corporate events and private celebrations in Hyderabad.",
  alternates: { canonical: "/catering" },
};

const OCCASIONS = [
  { t: "Weddings", d: "Ice cream counters for sangeets, receptions and the wedding feast.", note: "the dessert people queue for", cup: "honeymoon-delight", tilt: "-rotate-6" },
  { t: "Birthdays", d: "Fun flavours and easy servings for kids' parties and milestone birthdays.", note: "yes, strawberry for everyone", cup: "strawberry", tilt: "rotate-6" },
  { t: "Office & corporate", d: "Offsites, launches, festivals and team celebrations, handled properly.", note: "Friday sorted", cup: "chocolate", tilt: "-rotate-3" },
  { t: "Family occasions", d: "Housewarmings, anniversaries, poojas and get-togethers at home.", note: "for the whole family", cup: "raj-bhog", tilt: "rotate-3" },
];

const STEPS = [
  ["Tell us about it", "Share the date, the place and roughly how many guests using the form below."],
  ["We call you", "Our team gets in touch to talk through flavours, quantities and service."],
  ["Lock the plan", "We confirm the flavours, quantities and pricing with you."],
  ["On the day", "We deliver it frozen and serve it at your event."],
];

export default function Catering() {
  return (
    <div className="bg-butter text-ink">
      {/* ---------- opening ---------- */}
      <section className="paper relative overflow-hidden pb-20 pt-32 md:pb-28 md:pt-40">
        <div className="container-x grid items-center gap-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10">
          <div>
            <p className="eyebrow !text-toffee">Catering · Hyderabad &amp; Telangana</p>
            <h1 className={`mt-5 ${h1}`}>
              The ice cream counter <Wonk>everyone ends up at.</Wonk>
            </h1>
            <p className="mt-8 max-w-xl text-[17px] leading-relaxed text-ink/75">
              Weddings, birthdays, office parties and family functions. Tell us the date, the guests and the mood, and we&apos;ll
              put together an ice cream plan for it, then bring it frozen and serve it on the day.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <a href="#enquiry" className="pill-dark !px-6 !py-3.5 !text-[14px]">
                Plan my event <ArrowRight size={15} />
              </a>
              <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[14px] font-semibold underline decoration-ink/25 underline-offset-[6px] hover:decoration-ink">
                <WhatsApp /> Or message us on WhatsApp
              </a>
            </div>
          </div>

          {/* invitation card */}
          <Reveal className="relative mx-auto w-full max-w-[440px]">
            <figure className={`${polaroid} rotate-[2deg] pb-14`}>
              <Tape className="-top-3 left-10 -rotate-6" />
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image src="/images/craft-scoops.jpg" alt="A bowl of swirled mango and strawberry ice cream with a brass spoon" fill priority sizes="(min-width:1024px) 440px, 90vw" className="object-cover" />
              </div>
              <figcaption className="hand absolute bottom-4 left-5 right-5 text-[26px] leading-none text-ink/75">mango &amp; strawberry, for the table</figcaption>
            </figure>
            <div className="absolute bottom-28 -left-4 w-[210px] -rotate-[5deg] border border-ink/10 bg-surface px-5 py-4 shadow-[0_18px_40px_-20px_rgba(42,30,23,0.5)] sm:-left-16" style={lined}>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-ink/55">You&apos;re invited</p>
              <p className="hand mt-1 text-[24px] leading-[1.05] text-toffee">the ice cream is too</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- occasions ---------- */}
      <section className="py-20 md:py-28">
        <div className="container-x">
          <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
            <div>
              <p className="eyebrow !text-toffee">What we cater</p>
              <h2 className={`mt-4 ${h2}`}>Big day or small one, it gets a proper dessert.</h2>
            </div>
            <p className="max-w-md text-[16px] leading-relaxed text-ink/65 lg:justify-self-end">
              Individual 100 ml cups for easy serving, or 4 litre tubs for a scooping counter. Pick from any flavour on our menu.
            </p>
          </div>

          <ul className="mt-14">
            {OCCASIONS.map((o, i) => (
              <Reveal as="li" key={o.t} delay={i * 0.05} className="border-t border-ink/15 last:border-b">
                <a href="#enquiry" className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 py-8 md:grid-cols-[5.5rem_1.1fr_1fr_auto] md:gap-10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/images/cups/${o.cup}.webp`} alt="" className={`hidden w-[5.5rem] ${o.tilt} drop-shadow-lg transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-0 md:block`} />
                  <div>
                    <span className="block font-serif text-[clamp(1.8rem,3.6vw,3.1rem)] font-[430] leading-[1.02] tracking-[-0.025em] transition-colors group-hover:text-toffee">{o.t}</span>
                    <span className="hand mt-1 block text-[22px] leading-none text-toffee">{o.note}</span>
                  </div>
                  <span className="col-span-2 text-[15px] leading-relaxed text-ink/65 md:col-span-1">{o.d}</span>
                  <span className="row-start-1 col-start-2 grid size-12 place-items-center rounded-full border border-ink/20 transition-all group-hover:border-ink group-hover:bg-ink group-hover:text-butter md:col-start-auto md:row-start-auto">
                    <ArrowUpRight size={18} />
                  </span>
                </a>
              </Reveal>
            ))}
          </ul>
          <p className="mt-6 text-[14.5px] text-ink/65">
            Feeding a crowd and only need the tubs?{" "}
            <Link href="/wholesale?type=bulk#enquiry" className="font-semibold text-ink underline decoration-ink/25 underline-offset-4 hover:decoration-ink">
              Make a bulk enquiry
            </Link>
            .
          </p>
        </div>
      </section>

      {/* ---------- how it works ---------- */}
      <section className="tone-fixed bg-ink py-20 text-butter md:py-28">
        <div className="container-x">
          <p className="eyebrow !text-[#e3c79f]">How a booking works</p>
          <h2 className={`mt-4 max-w-3xl ${h2} text-butter`}>
            From first message to <Wonk className="text-[#e3c79f]">last scoop.</Wonk>
          </h2>
          <ol className="relative mt-16 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            <svg className="pointer-events-none absolute -top-6 left-0 hidden h-12 w-full lg:block" viewBox="0 0 1000 48" preserveAspectRatio="none" aria-hidden>
              <path d="M10 30 C 160 6, 300 44, 500 24 S 820 8, 990 28" fill="none" stroke="#e3c79f" strokeOpacity=".45" strokeWidth="2" strokeDasharray="6 8" />
            </svg>
            {STEPS.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 0.07} className="relative border-t border-butter/15 pt-6 lg:border-t-0 lg:pt-8">
                <span className="hand block text-[44px] leading-none text-[#e3c79f]">{i + 1}.</span>
                <h3 className="mt-3 font-serif text-[22px] font-[450] text-butter">{t}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-butter/65">{d}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- party calculator ---------- */}
      <section id="calculator" className="scroll-mt-20 py-20 md:py-28">
        <div className="container-x">
          <PartyCalculator />
        </div>
      </section>

      {/* ---------- enquiry ---------- */}
      <section id="enquiry" className="paper scroll-mt-20 py-20 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="eyebrow !text-toffee">Catering enquiry</p>
            <h2 className={`mt-4 ${h2}`}>Tell us about your event.</h2>
            <p className="mt-5 max-w-md text-[15.5px] leading-relaxed text-ink/70">
              The date and a rough guest count are enough to start. We&apos;ll call you back to work out the rest.
            </p>
            <div className="relative mt-10 hidden lg:block">
              <p className="hand -rotate-3 text-[28px] leading-tight text-toffee">
                rather talk?
                <br />
                call us
              </p>
              <Squiggle className="ml-24 -mt-2 rotate-[20deg] text-toffee" flip />
            </div>
            <div className="mt-4 flex flex-col gap-2 text-[15px]">
              {[SITE.phone, SITE.phone2].map((p) => (
                <a key={p} href={`tel:+91${p}`} className="inline-flex items-center gap-2.5 font-semibold hover:text-toffee">
                  <Phone size={16} className="text-toffee" /> +91 {p}
                </a>
              ))}
            </div>
          </div>
          <Reveal className="relative">
            <div className="relative border border-ink/10 bg-surface p-6 shadow-[0_24px_50px_-30px_rgba(42,30,23,0.45)] sm:p-10">
              <Tape className="-top-3 left-12 -rotate-3" />
              <Tape className="-top-3 right-12 rotate-[4deg]" />
              <EnquiryForm defaultType="catering" lockType />
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
