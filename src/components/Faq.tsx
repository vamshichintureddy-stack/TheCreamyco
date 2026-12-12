"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";

export function Faq({ items }: { items: { q: string; a: React.ReactNode }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-3">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div
            key={i}
            className={`rounded-2xl border transition-colors duration-300 ${
              isOpen ? "border-gold/50 bg-card shadow-[0_12px_30px_-18px_rgba(23,33,61,0.16)]" : "border-navy/10 bg-card/70 hover:border-navy/25"
            }`}
          >
            <button
              onClick={() => setOpen(isOpen ? null : i)}
              className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left"
              aria-expanded={isOpen}
            >
              <span className="font-serif text-xl md:text-2xl">{it.q}</span>
              <motion.span
                animate={{ rotate: isOpen ? 45 : 0 }}
                className={`grid size-9 shrink-0 place-items-center rounded-full border transition-colors ${
                  isOpen ? "border-navy bg-navy text-gold" : "border-navy/15 text-navy"
                }`}
              >
                <Plus size={16} />
              </motion.span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="max-w-3xl px-6 pb-6 leading-relaxed text-navy/70">{it.a}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
