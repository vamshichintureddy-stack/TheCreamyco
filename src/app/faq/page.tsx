import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Faq } from "@/components/Faq";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "FAQ", description: "Frequently asked questions about ordering, delivery, payment, catering and wholesale at THE CREAMY CO", alternates: { canonical: "/faq" } };

const FAQS = [
  { q: "Where do you deliver?", a: <>We deliver across Hyderabad and all Telangana PIN codes (500xxx–509xxx) from our Bahadurpally, Hyderabad (500043) hub. Enter your PIN code or share your current location on any product page or at checkout to check distance and estimated time. We don't currently deliver outside Telangana — for urgent requirements, call {SITE.phone} or {SITE.phone2}.</> },
  { q: "How long does delivery take?", a: "Estimated delivery times from our Bahadurpally hub: 1–30 km: 30 mins · 30–80 km: 1 hour · 80–150 km: 1 hr 40 mins · more than 150 km: 2:00 hours+. These are estimates and depend on order acceptance, stock, operating hours and delivery capacity." },
  { q: "What are the delivery charges?", a: "Delivery is free close to our store, and beyond that it is charged per km of distance, with GST added on the delivery fee. You see the distance and the full breakdown at checkout before you pay. See our Shipping & Delivery Policy for the current rates." },
  { q: "How can I pay?", a: "We accept online payments through Razorpay — UPI, debit and credit cards, net banking and wallets, depending on what's enabled. We never see or store your card details." },
  { q: "My payment went through but the order shows pending. What now?", a: "Occasionally banks take a few minutes to confirm. Your order updates automatically once the payment is confirmed by Razorpay. If money was debited and the order isn't confirmed, any captured amount is refunded to the original payment method as per our refund policy. You can also call us." },
  { q: "Can I cancel my order?", a: <>You can cancel online from your account until we start preparing it. After that, please call us. See our <Link className="underline" href="/policies/cancellation-refund">Cancellation & Refund Policy</Link>.</> },
  { q: "How do I track my order?", a: "Sign in and open My Orders to see a live progress tracker. If you opted in, you'll also get WhatsApp updates." },
  { q: "How should I store ice cream?", a: "Keep it frozen at -18°C or below and put it in the freezer as soon as it arrives. Don't refreeze ice cream that has melted." },
  { q: "Where can I find ingredients and allergen details?", a: "On each product page, once published by our team. If you have an allergy, please contact us before ordering." },
  { q: "Do you cater events?", a: <>Yes — weddings, birthdays, corporate events and private celebrations. <Link className="underline" href="/catering#enquiry">Send a catering enquiry</Link>.</> },
  { q: "Can my business stock your ice cream?", a: <>We supply retailers, supermarkets, restaurants, cafés, hotels and distributors. <Link className="underline" href="/wholesale#enquiry">Send a business enquiry</Link>.</> },
];

export default function FaqPage() {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.filter((f) => typeof f.a === "string").map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <PageHero eyebrow="Help" title={<>Frequently asked <em className="text-gold">questions.</em></>} />
      <section className="container-x max-w-4xl py-20"><Faq items={FAQS} /></section>
    </>
  );
}
