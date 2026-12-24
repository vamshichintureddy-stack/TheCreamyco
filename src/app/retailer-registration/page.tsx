import type { Metadata } from "next";
import Link from "next/link";
import { ApplyForm } from "@/components/trade/ApplyForm";
import { WaButton } from "@/components/WhatsApp";
import { waWholesale } from "@/lib/wa";
import { h2 } from "@/components/craft";
import { StudioHero } from "@/components/studio/Studio";

export const metadata: Metadata = {
  title: "Retailer Registration for Wholesale Ice Cream",
  description: "Register your shop, café, restaurant or hotel for wholesale ice cream from THE CREAMY CO in Hyderabad. Approved retailers get their own prices and online bulk ordering.",
  alternates: { canonical: "/retailer-registration" },
};

const STEPS = [
  ["Send the form", "Tell us about your business. You get an application ID straight away."],
  ["We review it", "Our team may ask for a little more information. You can answer online."],
  ["You get a login", "Once approved, you choose a password and see the prices set for your business."],
  ["Order in bulk", "Mix flavours in one order, repeat past orders and download invoices."],
];

export default function Page() {
  return (
    <div className="bg-butter text-ink">
      <StudioHero pack="carton" title="Open a trade account" intro="For shops, supermarkets, cafés, restaurants, hotels and caterers. Approved businesses get their own wholesale prices and can order 4 litre cartons online.">
        <a href="#apply" className="btn-primary">Apply now</a>
        <WaButton text={waWholesale()} className="btn-ghost">Wholesale enquiry on WhatsApp</WaButton>
      </StudioHero>
      <section className="container-x py-20 md:py-28">
        <h2 className={h2}>How it works</h2>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="rounded-xl bg-surface p-6">
              <p className="font-serif text-[21px] font-medium">{i + 1}. {t}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-ink/65">{d}</p>
            </li>
          ))}
        </ol>
      </section>
      <section id="apply" className="scroll-mt-24 pb-24 md:pb-32">
        <div className="container-x grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
          <div>
            <h2 className={h2}>Your application</h2>
            <p className="mt-4 text-[15.5px] leading-relaxed text-ink/65">A GST number is optional. Everything else helps us set the right prices for you.</p>
            <ul className="mt-7 space-y-3 text-[15px] font-semibold">
              <li><Link href="/application-status" className="underline decoration-ink/30 underline-offset-4 hover:decoration-ink">Already applied? Check your status</Link></li>
              <li><Link href="/trade/login" className="underline decoration-ink/30 underline-offset-4 hover:decoration-ink">Already approved? Sign in</Link></li>
              <li><Link href="/become-a-distributor" className="underline decoration-ink/30 underline-offset-4 hover:decoration-ink">Supplying other shops? Become a distributor</Link></li>
            </ul>
          </div>
          <div className="rounded-xl border border-ink/10 bg-surface p-6 sm:p-10"><ApplyForm kind="retailer" /></div>
        </div>
      </section>
    </div>
  );
}
