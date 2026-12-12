import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, Phone, Mail } from "lucide-react";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Reveal } from "@/components/Reveal";
import { WhatsApp } from "@/components/Social";
import { Tape, Wonk, lined, h1, h2 } from "@/components/craft";
import { getSettings } from "@/lib/settings";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact THE CREAMY CO by phone, email or WhatsApp, or visit us in Mythri Nagar, Kukatpally, Hyderabad.",
  alternates: { canonical: "/contact" },
};

export default async function Contact({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const c = (await getSettings()).company;
  const ld = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "THE CREAMY CO",
    telephone: ["+91" + c.phone, "+91" + c.phone2],
    email: c.email,
    address: { "@type": "PostalAddress", streetAddress: "H.No. 5-5-35/288/2, Plot No. 117, Mythri Nagar Colony, Kukatpally", addressLocality: "Hyderabad", addressRegion: "Telangana", postalCode: "500072", addressCountry: "IN" },
    hasMap: c.companyMap,
  };

  const ways = [
    { href: `tel:+91${c.phone}`, icon: <Phone size={20} />, k: "Call", v: `+91 ${c.phone}`, sub: c.phone2 ? `or +91 ${c.phone2}` : undefined, ext: false },
    { href: `https://wa.me/${c.whatsapp}`, icon: <WhatsApp />, k: "WhatsApp", v: "Send us a message", sub: "orders, questions, event dates", ext: true },
    { href: `mailto:${c.email}`, icon: <Mail size={20} />, k: "Email", v: c.email, sub: "for anything that needs detail", ext: false },
  ];

  return (
    <div className="bg-butter text-ink">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />

      {/* ---------- opening + postcard ---------- */}
      <section className="paper relative overflow-hidden pb-20 pt-32 md:pb-28 md:pt-40">
        <div className="container-x">
          <div className="max-w-3xl">
            <p className="eyebrow !text-toffee">Contact</p>
            <h1 className={`mt-5 ${h1}`}>
              Say hello. Or better, <Wonk>come by.</Wonk>
            </h1>
            <p className="mt-8 max-w-xl text-[17px] leading-relaxed text-ink/75">
              Orders, events, wholesale or a simple question. Call, message or write, whichever is easiest for you.
            </p>
          </div>

          {/* postcard */}
          <Reveal className="relative mx-auto mt-16 max-w-5xl">
            <div className="relative grid rotate-[-0.6deg] border border-ink/10 bg-surface shadow-[0_30px_60px_-30px_rgba(42,30,23,0.5)] md:grid-cols-[1.05fr_auto_0.95fr]">
              <Tape className="-top-3 left-14 -rotate-6" />
              <Tape className="-top-3 right-16 rotate-[5deg]" />

              {/* left: message */}
              <div className="relative p-7 sm:p-10">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image src="/images/craft-scoops.jpg" alt="A bowl of swirled mango and strawberry ice cream with a brass spoon" fill priority sizes="(min-width:768px) 480px, 90vw" className="object-cover" />
                </div>
                <p className="hand mt-6 text-[30px] leading-[1.1] text-ink/80">
                  Greetings from Kukatpally!
                  <br />
                  <span className="text-toffee">the freezer&apos;s full, come and see.</span>
                </p>
              </div>

              <span aria-hidden className="mx-7 border-t border-dashed border-ink/25 md:mx-0 md:my-10 md:border-l md:border-t-0" />

              {/* right: address side */}
              <div className="relative p-7 sm:p-10">
                <div className="flex items-start justify-between gap-6">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-ink/50">Post card</p>
                  <div className="relative -mr-1 -mt-1 w-[78px] rotate-[4deg] border-[3px] border-dotted border-toffee/50 bg-butter p-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/images/cups/kala-jamun.webp" alt="" className="mx-auto h-[70px] w-auto" />
                    <svg viewBox="0 0 120 120" className="absolute -bottom-7 -left-10 size-[72px] -rotate-12 text-toffee/60" aria-hidden>
                      <circle cx="60" cy="60" r="50" fill="none" stroke="currentColor" strokeWidth="2.5" />
                      <circle cx="60" cy="60" r="40" fill="none" stroke="currentColor" strokeWidth="1.2" />
                      <text x="60" y="56" textAnchor="middle" className="fill-current font-sans text-[13px] font-bold tracking-[0.12em]">HYD</text>
                      <text x="60" y="74" textAnchor="middle" className="fill-current font-sans text-[11px] font-bold tracking-[0.12em]">500 072</text>
                    </svg>
                  </div>
                </div>
                <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/55">To</p>
                <p className="mt-1 font-serif text-[24px] font-[460] leading-tight">THE CREAMY CO</p>
                <address className="mt-3 not-italic" style={lined}>
                  {SITE.addressLines.map((l) => (
                    <span key={l} className="block py-[5px] text-[15px] leading-[26px] text-ink/75">
                      {l}
                    </span>
                  ))}
                </address>
                <div className="mt-7 flex flex-wrap gap-3">
                  <a href={c.companyMap} target="_blank" rel="noopener noreferrer" className="pill-dark !px-5 !py-3 !text-[14px]">
                    Company on Maps <ArrowUpRight size={15} />
                  </a>
                  <a href={c.storeMap} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-ink/25 px-5 py-3 text-[14px] font-semibold transition hover:border-ink">
                    Store on Maps <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- ways to reach ---------- */}
      <section className="py-16 md:py-24">
        <div className="container-x">
          <p className="eyebrow !text-toffee">Quickest ways to reach us</p>
          <ul className="mt-8">
            {ways.map((w) => (
              <li key={w.k} className="border-t border-ink/15 last:border-b">
                <a
                  href={w.href}
                  {...(w.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group grid grid-cols-[auto_1fr_auto] items-center gap-x-5 gap-y-1 py-7 md:grid-cols-[3rem_10rem_1fr_auto] md:gap-8"
                >
                  <span className="grid size-11 place-items-center rounded-full bg-paper-deep text-toffee transition-colors group-hover:bg-ink group-hover:text-butter">{w.icon}</span>
                  <span className="text-[12px] font-semibold uppercase tracking-[0.16em] text-ink/55 md:text-[13px]">{w.k}</span>
                  <span className="col-span-3 break-all font-serif text-[clamp(1.5rem,3vw,2.5rem)] font-[430] leading-tight tracking-[-0.02em] transition-colors group-hover:text-toffee md:col-span-1 md:break-normal">
                    {w.v}
                    {w.sub && <span className="hand ml-0 block text-[22px] leading-none tracking-normal text-toffee md:ml-4 md:inline">{w.sub}</span>}
                  </span>
                  <span className="col-start-3 row-start-1 hidden size-12 place-items-center rounded-full border border-ink/20 transition-all group-hover:border-ink group-hover:bg-ink group-hover:text-butter sm:grid md:col-start-auto md:row-start-auto">
                    <ArrowUpRight size={18} />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- form ---------- */}
      <section id="enquiry" className="scroll-mt-20 bg-paper-deep py-20 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
          <div>
            <p className="eyebrow !text-toffee">Write to us</p>
            <h2 className={`mt-4 ${h2}`}>Send us a message.</h2>
            <p className="mt-5 max-w-sm text-[15.5px] leading-relaxed text-ink/70">
              Pick what it&apos;s about, leave your number, and our team will get back to you.
            </p>
            <p className="hand mt-10 hidden -rotate-3 text-[28px] leading-tight text-toffee lg:block">
              we&apos;d love to hear from you
            </p>
          </div>
          <Reveal className="relative">
            <div className="relative border border-ink/10 bg-surface p-6 shadow-[0_24px_50px_-30px_rgba(42,30,23,0.45)] sm:p-10">
              <Tape className="-top-3 left-12 -rotate-3" />
              <EnquiryForm defaultType={type || "general"} />
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
