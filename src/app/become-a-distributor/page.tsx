import type { Metadata } from "next";
import Link from "next/link";
import { ApplyForm } from "@/components/trade/ApplyForm";
import { WaButton } from "@/components/WhatsApp";
import { waDistributor } from "@/lib/wa";
import { h2 } from "@/components/craft";
import { StudioHero } from "@/components/studio/Studio";

export const metadata: Metadata = {
  title: "Become an Ice Cream Distributor in Telangana",
  description: "Apply to distribute THE CREAMY CO ice cream in Hyderabad and Telangana. Send your details online, get an application ID and see your own prices once approved.",
  alternates: { canonical: "/become-a-distributor" },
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
      <StudioHero pack="carton" title="Become a distributor" intro="Take THE CREAMY CO to shops, hotels and restaurants in your area. We make the ice cream in Hyderabad and supply it to you in 100 ml cups, 1 litre tubs and 4 litre cartons.">
        <a href="#apply" className="btn-primary">Apply now</a>
        <WaButton text={waDistributor()} className="btn-ghost">Distributor enquiry on WhatsApp</WaButton>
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
              <li><Link href="/retailer-registration" className="underline decoration-ink/30 underline-offset-4 hover:decoration-ink">Own a shop or restaurant? Register as a retailer</Link></li>
            </ul>
          </div>
          <div className="rounded-xl border border-ink/10 bg-surface p-6 sm:p-10"><ApplyForm kind="distributor" /></div>
        </div>
      </section>
    </div>
  );
}
