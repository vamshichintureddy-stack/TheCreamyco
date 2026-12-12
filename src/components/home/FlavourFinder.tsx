"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, RotateCcw, Sparkles } from "lucide-react";
import clsx from "clsx";

// The three families on the menu, as the products page groups them.
const FAMILY = {
  classic: { l: "Something classic", d: "the ones everyone grew up on", slugs: ["vanilla", "butterscotch", "chocolate", "strawberry", "tutti-frutti"] },
  nutty: { l: "Rich and nutty", d: "for the ones who pick out the nuts", slugs: ["raj-bhog", "kaju-kismis", "american-nuts", "caramel-nuts", "honeymoon-delight", "pista"] },
  fruity: { l: "Real fruit", d: "real pulp, nothing pretending", slugs: ["kala-jamun", "seethapal", "mango", "chikku", "black-currant", "tender-coconut"] },
} as const;
type Fam = keyof typeof FAMILY;

const WHO = [
  { k: "me", l: "Just me", pack: "100 ml cup", d: "a cup for one" },
  { k: "family", l: "The family", pack: "1 L family tub", d: "four to six people" },
  { k: "party", l: "A party", pack: "4 L tub", d: "twenty-plus guests" },
] as const;

const title = (s: string) => s.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");

/** Two taps to a suggestion: pick a mood, pick who it's for, get three flavours and the right pack. */
export function FlavourFinder() {
  const [fam, setFam] = useState<Fam | null>(null);
  const [who, setWho] = useState<(typeof WHO)[number] | null>(null);
  const [seed, setSeed] = useState(0);
  const step = !fam ? 0 : !who ? 1 : 2;

  const list: readonly string[] = fam ? FAMILY[fam].slugs : [];
  const picks = list.length ? [0, 1, 2].map((i) => list[(seed * 3 + i) % list.length]) : [];

  const chip = (on: boolean) =>
    clsx("group flex flex-col items-start rounded-2xl border px-5 py-4 text-left transition", on ? "border-ink bg-ink text-butter" : "border-ink/12 bg-card hover:-translate-y-0.5 hover:border-ink/40");

  return (
    <section className="py-20 md:py-28" aria-labelledby="finder-title">
      <div className="container-x">
        <div className="overflow-hidden rounded-[32px] border border-ink/10 bg-surface p-6 shadow-[0_30px_60px_-40px_rgba(36,18,61,0.5)] sm:p-10 lg:p-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow inline-flex items-center gap-2"><Sparkles size={13} /> Flavour finder</p>
              <h2 id="finder-title" className="mt-3 font-serif text-[clamp(2rem,3.6vw,3rem)] leading-[1.04] tracking-[-0.02em]">Not sure what to pick?</h2>
              <p className="mt-2 text-[15px] text-ink/60">Two taps and we'll suggest three flavours and the right pack.</p>
            </div>
            <ol className="flex items-center gap-2 text-[12px] font-semibold text-ink/45" aria-label="Progress">
              {["Mood", "Who's it for", "Your picks"].map((s, i) => (
                <li key={s} className={clsx("flex items-center gap-2", i <= step && "text-ink")}>
                  <span className={clsx("grid size-6 place-items-center rounded-full text-[11px]", i < step ? "bg-leaf text-white" : i === step ? "bg-ink text-butter" : "bg-ink/8")}>{i + 1}</span>
                  <span className="hidden sm:inline">{s}</span>
                  {i < 2 && <span aria-hidden className="h-px w-5 bg-ink/15" />}
                </li>
              ))}
            </ol>
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }} className="mt-8">
              {step === 0 && (
                <div className="grid gap-3 sm:grid-cols-3">
                  {(Object.keys(FAMILY) as Fam[]).map((k) => (
                    <button key={k} type="button" onClick={() => setFam(k)} className={chip(false)}>
                      <span className="mb-3 flex -space-x-3">
                        {FAMILY[k].slugs.slice(0, 3).map((s) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img key={s} src={`/images/cups/${s}.webp`} alt="" className="size-12 object-contain drop-shadow" />
                        ))}
                      </span>
                      <span className="font-serif text-[22px] leading-tight">{FAMILY[k].l}</span>
                      <span className="hand mt-1 text-[17px] text-toffee">{FAMILY[k].d}</span>
                    </button>
                  ))}
                </div>
              )}
              {step === 1 && (
                <div className="grid gap-3 sm:grid-cols-3">
                  {WHO.map((w) => (
                    <button key={w.k} type="button" onClick={() => setWho(w)} className={chip(false)}>
                      <span className="font-serif text-[22px] leading-tight">{w.l}</span>
                      <span className="mt-1 text-[13.5px] text-ink/55">{w.d} · {w.pack}</span>
                    </button>
                  ))}
                </div>
              )}
              {step === 2 && fam && who && (
                <div>
                  <p className="text-[15px] text-ink/65">
                    <b className="text-ink">{FAMILY[fam].l}</b> for <b className="text-ink">{who.l.toLowerCase()}</b>: we'd go with a <b className="text-ink">{who.pack}</b> of any of these.
                  </p>
                  <ul className="mt-5 grid gap-3 sm:grid-cols-3">
                    {picks.map((s, i) => (
                      <li key={s}>
                        <Link href={`/products/${s}`} className="group flex items-center gap-4 rounded-2xl border border-ink/10 bg-card p-3 pr-4 transition hover:-translate-y-0.5 hover:border-ink/30">
                          <span className="grid size-20 shrink-0 place-items-center rounded-xl bg-ivory">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={`/images/cups/${s}.webp`} alt="" className="h-16 w-16 object-contain transition-transform duration-300 group-hover:scale-110" />
                          </span>
                          <span className="min-w-0 flex-1">
                            {i === 0 && <span className="badge mb-1 bg-gold/25 text-gold-dark">Top pick</span>}
                            <span className="block font-serif text-[20px] leading-tight">{title(s)}</span>
                            <span className="text-[12.5px] text-ink/55">{who.pack}</span>
                          </span>
                          <ArrowRight size={16} className="shrink-0 text-ink/35 transition-transform group-hover:translate-x-1" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button type="button" onClick={() => setSeed((x) => x + 1)} className="btn-ghost !py-2.5"><Sparkles size={14} /> Show me others</button>
                    <button type="button" onClick={() => { setFam(null); setWho(null); }} className="btn-ghost !py-2.5"><RotateCcw size={14} /> Start again</button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
