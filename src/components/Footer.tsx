import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { Facebook, Instagram, WhatsApp, Youtube } from "./Social";

const QUICK = [
  ["Home", "/"],
  ["About Us", "/about"],
  ["Products", "/products"],
  ["Catering", "/catering"],
  ["Wholesale", "/wholesale"],
  ["Contact", "/contact"],
];

const POLICIES = [
  ["Privacy Policy", "/policies/privacy"],
  ["Terms & Conditions", "/policies/terms"],
  ["Refund & Cancellation", "/policies/cancellation-refund"],
  ["Delivery Policy", "/policies/shipping-delivery"],
];

export async function Footer() {
  const s = await getSettings();
  const c = s.company;
  const socials = [
    [s.social.instagram, Instagram, "Instagram"],
    [s.social.facebook, Facebook, "Facebook"],
    [s.social.youtube, Youtube, "YouTube"],
    [`https://wa.me/${c.whatsapp}`, WhatsApp, "WhatsApp"],
  ].filter(([href]) => href) as [string, () => React.JSX.Element, string][];

  return (
    <footer className="relative text-white">
      <div className="tone-fixed bg-[radial-gradient(120%_90%_at_15%_0%,#4a1585_0%,var(--color-violet)_45%,var(--color-violet-deep)_100%)] text-butter">
        <div className="container-x pb-10 pt-16">
          <Link href="/" className="inline-flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo.png" alt="" className="size-14 rounded-full ring-1 ring-white/30" />
            <span className="creamy text-3xl md:text-4xl">The Creamy Co</span>
          </Link>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/70">Small-batch ice cream, made in Hyderabad.</p>
          <p className="mt-2 flex items-baseline gap-2">
            <span className="hand text-[28px] leading-none text-gold">Vamshi Reddy</span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/60">Founder</span>
          </p>

          <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_0.8fr_0.8fr]">
            <div>
              <h3 className="font-sans text-base font-bold text-gold">Address</h3>
              <a href={c.companyMap} target="_blank" rel="noopener noreferrer" className="mt-3 block max-w-xs text-sm leading-relaxed text-white/75 hover:text-white">
                {c.address}
              </a>
            </div>
            <div>
              <h3 className="font-sans text-base font-bold text-gold">Get in touch</h3>
              <ul className="mt-3 space-y-2 text-sm text-white/75">
                <li><a href={`tel:+91${c.phone}`} className="hover:text-white">+91 {c.phone}</a></li>
                <li><a href={`tel:+91${c.phone2}`} className="hover:text-white">+91 {c.phone2}</a></li>
                <li><a href={`mailto:${c.email}`} className="break-all hover:text-white">{c.email}</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-sans text-base font-bold text-gold">Quick links</h3>
              <ul className="mt-3 space-y-2 text-sm text-white/75">
                {QUICK.map(([l, h]) => (
                  <li key={h}><Link href={h} className="hover:text-white">{l}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-sans text-base font-bold text-gold">Social media</h3>
              <ul className="mt-3 space-y-2 text-sm text-white/75">
                {socials.map(([href, Icon, label]) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-white">
                      <Icon /> {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="border-t border-white/15">
          <div className="container-x flex flex-col gap-3 py-5 text-xs text-white/65 md:flex-row md:items-center md:justify-between">
            <p>
              © 2026 THE CREAMY CO · All rights reserved
              {s.fssai && <> · FSSAI Lic. No. {s.fssai}</>}
              {s.gst && <> · GSTIN {s.gst}</>}
            </p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {POLICIES.map(([l, h]) => (
                <li key={h}><Link href={h} className="hover:text-white">{l}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
