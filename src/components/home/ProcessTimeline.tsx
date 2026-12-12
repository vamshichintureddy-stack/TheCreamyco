"use client";
import { motion, useScroll, useSpring } from "framer-motion";
import { useRef } from "react";
import { Wheat, CookingPot, Factory, ShieldCheck, Package, Snowflake } from "lucide-react";

export const STEPS = [
  { icon: Wheat, title: "Ingredients", text: "Selecting the dairy, fruit and flavourings that go into every batch." },
  { icon: CookingPot, title: "Preparation", text: "Mixing and pasteurising the base to the recipe, batch by batch." },
  { icon: Factory, title: "Production", text: "Ageing, churning and freezing to build a smooth, creamy texture." },
  { icon: ShieldCheck, title: "Quality checks", text: "Checking taste, texture and consistency before anything leaves." },
  { icon: Package, title: "Packaging", text: "Sealing cups, tubs and bulk packs for safe handling." },
  { icon: Snowflake, title: "Cold storage", text: "Holding product frozen until it's dispatched to you." },
];

export function ProcessTimeline({ light = false }: { light?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const scaleX = useSpring(scrollYProgress, { stiffness: 80, damping: 20 });

  return (
    <div ref={ref} className="relative mt-14">
      <div className={`absolute left-0 right-0 top-7 hidden h-px lg:block ${light ? "bg-ivory/15" : "bg-navy/10"}`} />
      <motion.div style={{ scaleX }} className="absolute left-0 right-0 top-7 hidden h-px origin-left bg-gold lg:block" />

      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {STEPS.map((s, i) => (
          <motion.li
            key={s.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.6 }}
            className={`group relative rounded-2xl border p-5 transition-all duration-300 ${
              light
                ? "border-ivory/10 bg-ivory/[0.04] hover:border-gold/40 hover:bg-ivory/[0.07]"
                : "border-navy/10 bg-card hover:border-gold/50 hover:shadow-lg"
            }`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`relative z-10 grid size-12 place-items-center rounded-full border transition-transform duration-300 group-hover:scale-105 ${
                  light ? "border-gold/40 bg-navy text-gold" : "border-gold/50 bg-ivory text-cocoa"
                }`}
              >
                <s.icon size={20} strokeWidth={1.5} />
              </span>
              <span className={`text-[11px] font-bold tracking-[0.22em] ${light ? "text-gold/80" : "text-cocoa/70"}`}>
                0{i + 1}
              </span>
            </div>
            <h3 className="mt-5 font-serif text-xl">{s.title}</h3>
            <p className={`mt-2 text-sm leading-relaxed ${light ? "text-ivory/65" : "text-navy/65"}`}>{s.text}</p>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
