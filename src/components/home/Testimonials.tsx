"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";

type T = { _id: string; name: string; context?: string; quote: string };


/** Real, admin-approved reviews only — the section stays hidden until there are some. */
export function Testimonials({ items }: { items: T[] }) {
  const [page, setPage] = useState(0);
  if (!items.length) return null;
  const pages = Math.ceil(items.length / 3);
  const shown = items.slice(page * 3, page * 3 + 3);
  const initials = (n: string) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <section id="reviews" className="relative overflow-hidden bg-butter pb-20 pt-4 md:pb-28">
      <div className="container-x relative">
        <div className="text-center">
          <h2 className="text-[clamp(2rem,3.8vw,3.25rem)] font-[440] tracking-[-0.025em] text-ink">What people tell us</h2>
          <p className="mx-auto mt-2 max-w-xs text-sm text-ink/65">Real words from people who can&apos;t get enough of THE CREAMY CO</p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {shown.map((t, k) => (
              <motion.figure
                key={t._id}
                initial={{ opacity: 0, y: 40, rotate: 0 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.6, delay: k * 0.08 }}
                className="flex flex-col rounded-[22px] border border-ink/10 bg-surface p-7"
              >
                <span className="font-serif text-5xl leading-none text-toffee">&ldquo;</span>
                <blockquote className="mt-1 flex-1 font-serif text-[17px] leading-relaxed text-ink/85">{t.quote}</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-full bg-mint text-xs font-bold text-leaf-dark">{initials(t.name)}</span>
                  <span>
                    <span className="block text-sm font-bold text-ink">{t.name}</span>
                    {t.context && <span className="block text-xs text-ink/50">{t.context}</span>}
                  </span>
                </figcaption>
              </motion.figure>
            ))}
          </AnimatePresence>
        </div>

        {pages > 1 && (
          <div className="mt-10 flex justify-center gap-3">
            <button onClick={() => setPage((p) => (p - 1 + pages) % pages)} aria-label="Previous reviews" className="grid size-10 place-items-center rounded-full border border-ink/20 bg-transparent hover:bg-ink hover:text-butter">
              <ArrowLeft size={16} />
            </button>
            <button onClick={() => setPage((p) => (p + 1) % pages)} aria-label="Next reviews" className="grid size-10 place-items-center rounded-full border border-ink/20 bg-transparent hover:bg-ink hover:text-butter">
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
