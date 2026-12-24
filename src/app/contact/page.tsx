import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Phone, Mail } from "lucide-react";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Reveal } from "@/components/Reveal";
import { WhatsApp } from "@/components/Social";
import { h2 } from "@/components/craft";
import { getSettings } from "@/lib/settings";
import { businessLd } from "@/lib/business-ld";
import { JsonLd } from "@/lib/jsonld";
import { StudioHero } from "@/components/studio/Studio";

export const metadata: Metadata = {
  title: "Contact Us in Hyderabad",
  description: "Contact THE CREAMY CO by phone, email or WhatsApp, or visit us in Mythri Nagar, Kukatpally, Hyderabad.",
  alternates: { canonical: "/contact" },
};

export default async function Contact({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const settings = await getSettings();
  const c = settings.company;
  const ways = [
    { href: `tel:+91${c.phone}`, icon: <Phone size={20} />, k: "Call", v: `+91 ${c.phone}`, sub: c.phone2 ? `or +91 ${c.phone2}` : undefined, ext: false },
    { href: `https://wa.me/${c.whatsapp}`, icon: <WhatsApp />, k: "WhatsApp", v: "Send us a message", sub: "orders, questions, event dates", ext: true },
    { href: `mailto:${c.email}`, icon: <Mail size={20} />, k: "Email", v: c.email, sub: "for anything that needs detail", ext: false },
  ];

  return (
    <div className="bg-butter text-ink">
      <JsonLd data={businessLd(settings)} />

      {/* ---------- opening + postcard ---------- */}
      <StudioHero title="Talk to us" intro="Orders, events, wholesale or a simple question. Call, message or write, whichever is easiest for you." />
      <section className="pt-6">
        <div className="container-x">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl bg-surface p-7 sm:p-10">
              <h2 className="text-[26px] font-medium">Our address</h2>
              <address className="mt-4 max-w-sm text-[16.5px] not-italic leading-relaxed font-medium text-ink/85">{c.address}</address>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href={c.companyMap} target="_blank" rel="noopener noreferrer" className="btn-primary">Company on Maps <ArrowUpRight size={15} /></a>
                <a href={c.storeMap} target="_blank" rel="noopener noreferrer" className="btn-ghost">Store on Maps <ArrowUpRight size={15} /></a>
              </div>
            </div>
            <div className="rounded-xl bg-surface p-7 sm:p-10">
              <h2 className="text-[26px] font-medium">For your business</h2>
              <p className="mt-4 max-w-sm text-[16.5px] leading-relaxed font-medium text-ink/85">Wholesale cartons, retailer accounts and distributor applications have their own pages.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/wholesale" className="btn-ghost">Wholesale</Link>
                <Link href="/become-a-distributor" className="btn-ghost">Become a distributor</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- ways to reach ---------- */}
      <section className="py-16 md:py-24">
        <div className="container-x">
          <h2 className={h2}>Quickest ways to reach us</h2>
          <ul className="mt-8">
            {ways.map((w) => (
              <li key={w.k} className="border-t border-ink/15 last:border-b">
                <a
                  href={w.href}
                  {...(w.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group grid grid-cols-[auto_1fr_auto] items-center gap-x-5 gap-y-1 py-7 md:grid-cols-[3rem_10rem_1fr_auto] md:gap-8"
                >
                  <span className="grid size-11 place-items-center rounded-full bg-paper-deep text-toffee transition-colors group-hover:bg-ink group-hover:text-butter">{w.icon}</span>
                  <span className="text-[12px] font-semibold text-ink/55 md:text-[13px]">{w.k}</span>
                  <span className="col-span-3 break-all font-serif text-[clamp(1.5rem,3vw,2.5rem)] font-medium leading-tight tracking-[-0.02em] transition-colors group-hover:text-toffee md:col-span-1 md:break-normal">
                    {w.v}
                    {w.sub && <span className="ml-0 block font-sans text-[15px] tracking-normal text-toffee md:ml-4 md:inline">{w.sub}</span>}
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
            <h2 className={`${h2}`}>Send us a message.</h2>
            <p className="mt-5 max-w-sm text-[15.5px] leading-relaxed text-ink/70">
              Pick what it&apos;s about, leave your number, and our team will get back to you.
            </p>
          </div>
          <Reveal className="relative">
            <div className="relative border border-ink/10 bg-surface p-6 shadow-[0_24px_50px_-30px_rgba(0,0,0,0.45)] sm:p-10">
              <EnquiryForm defaultType={type || "general"} />
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
