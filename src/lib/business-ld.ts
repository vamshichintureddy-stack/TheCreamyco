import type { PublicSettings } from "./settings";
import { SITE } from "./site";

/** LocalBusiness details for Google, built from Admin > Settings. */
export function businessLd(s: PublicSettings) {
  const pin = s.company.address.match(/\b(\d{3})\s?(\d{3})\b/);
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITE.url}/#business`,
    name: "THE CREAMY CO",
    description: "Ice cream manufacturer in Hyderabad supplying homes, shops, restaurants, cafés and distributors.",
    url: SITE.url,
    logo: `${SITE.url}/brand/logo.png`,
    image: `${SITE.url}/images/packs/tub-1l.webp`,
    telephone: `+91${s.company.phone}`,
    email: s.company.email,
    address: { "@type": "PostalAddress", streetAddress: s.company.address, addressLocality: "Hyderabad", addressRegion: "Telangana", ...(pin && { postalCode: pin[1] + pin[2] }), addressCountry: "IN" },
    hasMap: s.company.companyMap,
    areaServed: ["Hyderabad", "Telangana"],
    openingHoursSpecification: { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: s.delivery.openTime, closes: s.delivery.closeTime },
    sameAs: [s.social.instagram, s.social.facebook, s.social.youtube].filter(Boolean),
  };
}
