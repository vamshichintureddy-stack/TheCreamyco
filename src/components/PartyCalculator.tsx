"use client";
import { useState } from "react";
import { Minus, Plus, MessageCircle, ArrowRight } from "lucide-react";
import clsx from "clsx";
import { SITE } from "@/lib/site";

const PORTIONS = [
  { k: "light", l: "Small scoop", ml: 70, d: "after a big meal" },
  { k: "regular", l: "Regular", ml: 100, d: "one cup each" },
  { k: "generous", l: "Generous", ml: 150, d: "dessert is the star" },
] as const;

/** "How much ice cream do I need?" — guests × portion, turned into 4 L tubs, 1 L tubs or 100 ml cups. */
export function PartyCalculator() {
  const [guests, setGuests] = useState(50);
  const [portion, setPortion] = useState<(typeof PORTIONS)[number]["k"]>("regular");
  const ml = PORTIONS.find((p) => p.k === portion)!.ml;
  const total = guests * ml;
  const litres = total / 1000;
  const big = Math.floor(total / 4000);
  const rest = total - big * 4000;
  const small = Math.ceil(rest / 1000);
  const cups = Math.ceil(total / 100);
  const allTubs = Math.ceil(total / 4000);

  const plans = [
    { t: "Scooping counter", v: `${allTubs} × 4 L tub${allTubs === 1 ? "" : "s"}`, d: "Best for weddings and big parties. Someone scoops at a counter.", img: "/images/packs/box-4l.webp" },
    { t: "Mixed", v: [big && `${big} × 4 L`, small && `${small} × 1 L`].filter(Boolean).join(" + ") || "1 × 1 L", d: "Big tubs for the crowd, 1 L tubs so you can offer more flavours.", img: "/images/packs/tub-1l.webp" },
    { t: "Ready cups", v: `${cups} × 100 ml cups`, d: "No scooping. Hand them out straight from the freezer box.", img: "/images/cups/vanilla.webp" },
  ];

  const msg = `Hi THE CREAMY CO, I'm planning an event for about ${guests} guests (${PORTIONS.find((p) => p.k === portion)!.l.toLowerCase()} portions, around ${litres.toFixed(1)} L). Can you help with flavours and a quote?`;

  return (
    <div className="overflow-hidden rounded-[28px] border border-ink/10 bg-surface shadow-[0_30px_60px_-40px_rgba(36,18,61,0.55)]">
      <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
        <div>
          <p className="eyebrow">Party calculator</p>
          <h2 className="mt-3 font-serif text-[clamp(1.9rem,3vw,2.6rem)] leading-[1.05] tracking-[-0.02em]">How much ice cream do you need?</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-ink/60">Move the slider to your guest count. It's a starting point; we'll fine-tune it with you.</p>

          <div className="mt-8">
            <div className="flex items-end justify-between">
              <label htmlFor="guests" className="label !mb-0">Guests</label>
              <div className="flex items-center gap-1 rounded-full border border-ink/15 bg-card p-1">
                <button type="button" onClick={() => setGuests((g) => Math.max(5, g - 5))} className="grid size-8 place-items-center rounded-full hover:bg-ink/5" aria-label="Fewer guests"><Minus size={14} /></button>
                <input
                  aria-label="Number of guests"
                  inputMode="numeric"
                  value={guests}
                  onChange={(e) => setGuests(Math.min(5000, Math.max(1, Number(e.target.value.replace(/\D/g, "")) || 1)))}
                  className="w-14 bg-transparent text-center font-serif text-[22px] focus:outline-none"
                />
                <button type="button" onClick={() => setGuests((g) => Math.min(5000, g + 5))} className="grid size-8 place-items-center rounded-full hover:bg-ink/5" aria-label="More guests"><Plus size={14} /></button>
              </div>
            </div>
            <input id="guests" type="range" min={5} max={1000} step={5} value={Math.min(guests, 1000)} onChange={(e) => setGuests(Number(e.target.value))} className="mt-4 w-full accent-[var(--color-toffee)]" />
          </div>

          <div className="mt-7">
            <span className="label">Portion size</span>
            <div className="grid grid-cols-3 gap-2">
              {PORTIONS.map((p) => (
                <button
                  key={p.k}
                  type="button"
                  onClick={() => setPortion(p.k)}
                  aria-pressed={portion === p.k}
                  className={clsx("rounded-2xl border px-3 py-3 text-left transition", portion === p.k ? "border-ink bg-ink text-butter" : "border-ink/15 bg-card hover:border-ink/40")}
                >
                  <span className="block text-[13.5px] font-semibold">{p.l}</span>
                  <span className="block text-[11.5px] opacity-70">{p.ml} ml · {p.d}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-4 border-b border-ink/10 pb-4">
            <p className="text-[14px] text-ink/60">You'll need about</p>
            <p className="font-serif text-[clamp(2.2rem,4vw,3rem)] leading-none">{litres % 1 === 0 ? litres : litres.toFixed(1)} <span className="text-[0.5em] text-ink/60">litres</span></p>
          </div>
          <ul className="mt-5 grid gap-3">
            {plans.map((p) => (
              <li key={p.t} className="flex items-center gap-4 rounded-2xl border border-ink/10 bg-card p-3.5 pr-5">
                <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-ivory">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.img} alt="" className="h-12 w-12 object-contain" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-bold uppercase tracking-[0.14em] text-toffee">{p.t}</span>
                  <span className="block font-serif text-[20px] leading-tight">{p.v}</span>
                  <span className="block text-[12.5px] text-ink/55">{p.d}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#enquiry" className="btn-primary">Send an enquiry <ArrowRight size={15} /></a>
            <a href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              <MessageCircle size={15} /> Ask on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
