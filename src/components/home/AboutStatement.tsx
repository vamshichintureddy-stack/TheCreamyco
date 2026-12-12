"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const STEPS = [
  ["01", "Cream first", "We start every batch with 35–40% organic cream, so it is dense and slow to melt, never airy."],
  ["02", "Real things in it", "Fruit pulp from the season, whole cashews, raisins and pistachios. No essences pretending to be fruit."],
  ["03", "Kept cold all the way", "Hardened overnight, packed by hand and carried to your door in cold-chain boxes."],
];

export function AboutStatement() {
  return (
    <section id="about" className="relative bg-butter py-20 text-ink md:py-28">
      <div className="container-x grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
        <motion.figure
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-[520px]"
        >
          <div className="rotate-[-1.5deg] bg-surface p-3 pb-14 shadow-[0_1px_2px_rgba(42,30,23,0.12),0_18px_40px_-18px_rgba(42,30,23,0.35)]">
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image src="/images/craft-scoops.jpg" alt="A bowl of swirled mango and strawberry ice cream with a brass spoon" fill sizes="(min-width:1024px) 520px, 90vw" className="object-cover" />
            </div>
            <figcaption className="hand absolute bottom-3 left-5 text-[24px] text-ink/70">mango &amp; strawberry swirl</figcaption>
          </div>
        </motion.figure>

        <div>
          <p className="eyebrow !text-toffee">From our kitchen</p>
          <h2 className="mt-4 text-[clamp(2rem,3.8vw,3.25rem)] font-[440] leading-[1.06] tracking-[-0.025em]">
            We still make every batch ourselves, a few tubs at a time.
          </h2>
          <ol className="mt-10 space-y-7">
            {STEPS.map(([n, t, d]) => (
              <li key={n} className="grid grid-cols-[3rem_1fr] gap-4 border-t border-ink/12 pt-6">
                <span className="font-serif text-lg italic text-toffee">{n}</span>
                <div>
                  <h3 className="font-sans text-[15px] font-bold">{t}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-ink/70">{d}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link href="/about" className="mt-9 inline-flex items-center gap-1.5 text-[14px] font-semibold underline decoration-ink/25 underline-offset-[6px] hover:decoration-ink">
            Read our story <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}
