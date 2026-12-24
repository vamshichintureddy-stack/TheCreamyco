// Verified company information supplied by THE CREAMY CO (Phase 10).
// Admin Settings can override these values at runtime.
export const SITE = {
  name: "THE CREAMY CO",
  tagline: "Crafted for Moments Worth Savouring.",
  phone: "6309312041",
  phone2: "7661877813",
  email: "Thecremyco@gmail.com",
  whatsapp: "916309312041",
  addressLines: [
    "H.No. 5-5-35/288/2, Plot No. 117,",
    "Mythri Nagar Colony, Kukatpally,",
    "Medchal District, Hyderabad - 500 072,",
    "Telangana State, India.",
  ],
  companyMap: "https://maps.app.goo.gl/Qwte7uYN3DVMBEZA7",
  storeMap: "https://maps.app.goo.gl/dn3BWCB1pxLhA3Nh6",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  outOfZoneMessage:
    "Sorry for the inconvenience! We currently only deliver across Hyderabad & Telangana. For urgent requirements outside Telangana, please contact our team — we will be happy to explore possible alternatives.",
};

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Shop" },
  { href: "/wholesale", label: "Wholesale 4L" },
  { href: "/become-a-distributor", label: "Distributors" },
  { href: "/manufacturing", label: "Manufacturing" },
  { href: "/catering", label: "Catering" },
  { href: "/about", label: "About" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

export const CATEGORIES = [
  { slug: "classic", name: "Classic Range", blurb: "Vanilla, Butterscotch, Chocolate & Strawberry." },
  { slug: "dry-fruits", name: "Dry Fruits Range", blurb: "Caramel Nuts, Raj Bhog, Kaju Kismis & more." },
  { slug: "natural-fruits", name: "Natural Fruits Range", blurb: "Kala Jamun, Seethapal & Chikku." },
  { slug: "cups", name: "100 ml Cups", blurb: "Every flavour in a single-serve cup." },
  { slug: "family-packs", name: "Family Packs (1L)", blurb: "Every flavour, made for sharing." },
  { slug: "bulk", name: "4 Litres Bulk", blurb: "Every flavour for events, cafés and bulk orders." },
];

export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);
