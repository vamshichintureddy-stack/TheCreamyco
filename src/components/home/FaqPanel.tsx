"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { Facebook, Instagram, WhatsApp } from "../Social";

const FAQS = [
  {
    e: "🍨",
    q: "What makes your ice cream different?",
    a: "We make every batch ourselves at our Kukatpally facility using 35–40% organic cream, real dry fruits and natural fruit pulp — so the texture and taste stay the same, scoop after scoop.",
  },
  {
    e: "🚚",
    q: "Do you offer home delivery?",
    a: "Yes. We deliver frozen, in cold-chain packaging, across Hyderabad and Telangana. Check your exact location from the cart to confirm serviceability and delivery time.",
  },
  {
    e: "🥛",
    q: "Do you have pure milk-based options?",
    a: "Yes — 100% pure milk-based options are available alongside our classic cream recipes. Ask our team when you order.",
  },
  {
    e: "🎉",
    q: "Can I order in bulk for events or parties?",
    a: "Absolutely. Every flavour comes in 4 litre bulk tubs, and we run catering counters for weddings, birthdays and corporate events.",
  },
  {
    e: "📦",
    q: "Which pack sizes can I buy?",
    a: "Every flavour is available as a 100 ml cup, a 1 litre family pack and a 4 litre bulk tub.",
  },
];

export function FaqPanel({ whatsapp, instagram, facebook }: { whatsapp: string; instagram?: string; facebook?: string }) {
  const [open, setOpen] = useState<number | null>(0);
  const socials = [
    [instagram, Instagram, "Instagram"],
    [facebook, Facebook, "Facebook"],
    [`https://wa.me/${whatsapp}`, WhatsApp, "WhatsApp"],
  ].filter(([h]) => h) as [string, () => React.JSX.Element, string][];

  return (
    <section id="faq" className="bg-butter py-20 text-ink md:py-28">
      <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="flex flex-col">
          <p className="eyebrow !text-toffee">Questions</p>
          <h2 className="mt-4 text-[clamp(2rem,3.8vw,3.25rem)] font-medium leading-[1.05] tracking-[-0.025em]">Before you order</h2>
          <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-ink/70">
            Anything else, message us on WhatsApp. A real person from the kitchen answers.
          </p>
          <div className="mt-8 flex gap-2">
            {socials.map(([href, Icon, label]) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="grid size-11 place-items-center rounded-full border border-ink/20 text-ink transition hover:border-ink hover:bg-ink hover:text-butter"
              >
                <Icon />
              </a>
            ))}
          </div>
        </div>

        <div className="border-t border-ink/15">
          {FAQS.map((f, k) => {
            const isOpen = open === k;
            return (
              <div key={f.q} className="border-b border-ink/15">
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : k)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-${k}`}
                    className="flex w-full items-center justify-between gap-6 py-5 text-left"
                  >
                    <span className="font-serif text-[19px] font-medium leading-snug tracking-[-0.01em] md:text-[21px]">{f.q}</span>
                    <motion.span animate={{ rotate: isOpen ? 45 : 0 }} className="grid size-8 shrink-0 place-items-center rounded-full border border-ink/20">
                      <Plus size={15} />
                    </motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-${k}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-xl pb-6 text-[15px] leading-relaxed text-ink/72">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
