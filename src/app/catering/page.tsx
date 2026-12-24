import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Phone } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { EnquiryForm } from "@/components/EnquiryForm";
import { PartyCalculator } from "@/components/PartyCalculator";
import { WhatsApp } from "@/components/Social";
import { h2 } from "@/components/craft";
import { SITE } from "@/lib/site";
import { StudioHero, StudioTile } from "@/components/studio/Studio";

export const metadata: Metadata = {
  title: "Ice Cream Catering in Hyderabad",
  description: "Ice cream catering for weddings, birthdays, corporate events and private celebrations in Hyderabad.",
  alternates: { canonical: "/catering" },
};

const OCCASIONS = [
  { t: "Weddings", d: "Ice cream counters for sangeets, receptions and the wedding feast.", note: "Counters or cups", cup: "honeymoon-delight" },
  { t: "Birthdays", d: "Fun flavours and easy servings for kids' parties and milestone birthdays.", note: "Easy to serve", cup: "strawberry" },
  { t: "Office & corporate", d: "Offsites, launches, festivals and team celebrations, handled properly.", note: "Any team size", cup: "chocolate" },
  { t: "Family occasions", d: "Housewarmings, anniversaries, poojas and get-togethers at home.", note: "At home or at a hall", cup: "raj-bhog" },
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
      <StudioHero
        title="Ice cream catering for every celebration"
        intro="Weddings, birthdays, office parties and family functions. Tell us the date and the number of guests. We'll plan the ice cream, bring it frozen and serve it on the day."
        aside={<div className="relative mx-auto aspect-[4/5] w-full max-w-[440px] overflow-hidden rounded-xl"><Image src="/videos/wedding-reception.jpg" alt="A couple enjoying our ice cream at their wedding reception" fill priority sizes="(min-width:1024px) 440px, 90vw" className="object-cover" /></div>}
      >
        <a href="#enquiry" className="btn-primary">Plan my event</a>
        <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-ghost"><WhatsApp /> WhatsApp</a>
      </StudioHero>

      {/* ---------- occasions ---------- */}
      <section className="py-20 md:py-28">
        <div className="container-x">
          <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
            <div>
              <h2 className={`${h2}`}>Big day or small one</h2>
            </div>
            <p className="max-w-md text-[16px] leading-relaxed text-ink/65 lg:justify-self-end">
              Individual 100 ml cups for easy serving, or 4 litre tubs for a scooping counter. Pick from any flavour on our menu.
            </p>
          </div>

          <ul className="mt-14">
            {OCCASIONS.map((o, i) => (
              <Reveal as="li" key={o.t} delay={i * 0.05} className="border-t border-ink/15 last:border-b">
                <a href="#enquiry" className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 py-8 md:grid-cols-[5.5rem_1.1fr_1fr_auto] md:gap-10">
                  <StudioTile p={{ slug: o.cup }} className="hidden md:block" />
                  <div>
                    <span className="block font-serif text-[clamp(1.8rem,3.6vw,3.1rem)] font-medium leading-[1.02] tracking-[-0.025em] transition-colors group-hover:text-toffee">{o.t}</span>
                    <span className="mt-1 block text-[15px] text-toffee">{o.note}</span>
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
      <section className="bg-deep py-20 text-ink md:py-28">
        <div className="container-x">
          <h2 className={`max-w-3xl ${h2} text-ink`}>
            From first message to last scoop
          </h2>
          <ol className="relative mt-16 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 0.07} className="relative border-t border-ink/15 pt-6 lg:border-t-0 lg:pt-8">
                <span className="block text-[24px] font-medium text-gold">{i + 1}.</span>
                <h3 className="mt-3 font-serif text-[22px] font-medium text-ink">{t}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-ink/65">{d}</p>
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
            <h2 className={`${h2}`}>Tell us about your event.</h2>
            <p className="mt-5 max-w-md text-[15.5px] leading-relaxed text-ink/70">
              The date and a rough guest count are enough to start. We&apos;ll call you back to work out the rest.
            </p>
            <div className="mt-4 flex flex-col gap-2 text-[15px]">
              {[SITE.phone, SITE.phone2].map((p) => (
                <a key={p} href={`tel:+91${p}`} className="inline-flex items-center gap-2.5 font-semibold hover:text-toffee">
                  <Phone size={16} className="text-toffee" /> +91 {p}
                </a>
              ))}
            </div>
          </div>
          <Reveal className="relative">
            <div className="relative border border-ink/10 bg-surface p-6 shadow-[0_24px_50px_-30px_rgba(0,0,0,0.45)] sm:p-10">
              <EnquiryForm defaultType="catering" lockType />
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
