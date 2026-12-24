import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { Facebook, Instagram, WhatsApp, Youtube } from "./Social";

const QUICK = [
  ["Shop ice cream", "/products"],
  ["Manufacturing", "/manufacturing"],
  ["Catering", "/catering"],
  ["About us", "/about"],
  ["Gallery", "/gallery"],
  ["Questions", "/faq"],
  ["Contact", "/contact"],
];

const BUSINESS = [
  ["4L wholesale", "/wholesale"],
  ["Become a distributor", "/become-a-distributor"],
  ["Retailer registration", "/retailer-registration"],
  ["Retailer login", "/trade"],
  ["Application status", "/application-status"],
  ["Company profile (PDF)", "/company-profile.pdf"],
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
      <div className="border-t border-ink/10 bg-deep text-ink">
        <div className="container-x pb-10 pt-16">
          <Link href="/" className="inline-flex items-center gap-4 md:gap-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo.png" alt="" className="size-[clamp(3.5rem,7vw,5.5rem)] rounded-full" />
            <span className="creamy text-[clamp(2.1rem,7.4vw,6.4rem)] leading-[0.95] !tracking-[-0.05em]">THE CREAMY CO</span>
          </Link>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/70">Handcrafted ice cream, made in Hyderabad.</p>
          <p className="mt-2 flex items-baseline gap-2">
            <span className="hand text-[21px] leading-snug text-gold">Vamshi Reddy</span>
            <span className="text-[13px] font-semibold text-white/60">Founder</span>
          </p>

          <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1.1fr_0.9fr_1.1fr_0.7fr]">
            <div>
              <h3 className="font-sans text-base font-bold text-ink">Address</h3>
              <a href={c.companyMap} target="_blank" rel="noopener noreferrer" className="mt-3 block max-w-xs text-sm leading-relaxed text-white/75 hover:text-white">
                {c.address}
              </a>
            </div>
            <div>
              <h3 className="font-sans text-base font-bold text-ink">Get in touch</h3>
              <ul className="mt-3 space-y-2 text-sm text-white/75">
                <li><a href={`tel:+91${c.phone}`} className="hover:text-white">+91 {c.phone}</a></li>
                <li><a href={`tel:+91${c.phone2}`} className="hover:text-white">+91 {c.phone2}</a></li>
                <li><a href={`mailto:${c.email}`} className="break-all hover:text-white">{c.email}</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-sans text-base font-bold text-ink">Explore</h3>
              <ul className="mt-3 text-sm text-white/75">
                {QUICK.map(([l, h]) => (
                  <li key={h}><Link href={h} className="inline-block py-1.5 hover:text-white">{l}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-sans text-base font-bold text-ink">For business</h3>
              <ul className="mt-3 text-sm text-white/75">
                {BUSINESS.map(([l, h]) => (
                  <li key={h}>{h.endsWith(".pdf") ? <a href={h} target="_blank" rel="noopener" className="inline-block py-1.5 hover:text-white">{l}</a> : <Link href={h} className="inline-block py-1.5 hover:text-white">{l}</Link>}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-sans text-base font-bold text-ink">Follow us</h3>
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

          {/* licences: FSSAI logo with the licence number under it, and GSTIN */}
          <div className="mt-12 flex flex-wrap items-stretch gap-4">
            <div className="flex flex-col items-center justify-center rounded-2xl bg-white px-5 py-3 text-center shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/fssai-logo.png" alt="FSSAI" width={300} height={148} className="h-10 w-auto" />
              <p className="mt-1.5 font-sans text-[11px] font-bold tracking-wide text-[#1f2a6b]">Lic. No. {s.fssai}</p>
            </div>
            <div className="flex flex-col justify-center rounded-2xl border border-white/20 bg-white/[0.06] px-5 py-3">
              <p className="text-[13px] font-semibold text-ink">GSTIN</p>
              <p className="mt-1 font-mono text-[14px] font-semibold tracking-wider text-white">{s.gst}</p>
            </div>
          </div>
        </div>
        <div className="border-t border-white/15">
          <div className="container-x flex flex-col gap-3 py-5 text-xs text-white/65 md:flex-row md:items-center md:justify-between">
            <p>
              © {new Date().getFullYear()} THE CREAMY CO. All rights reserved.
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
