"use client";
import { useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";

/**
 * Manufacturing film at the top of the page: muted, looping, always playing.
 * Deep violet stage with soft glows, a gold frame with corner marks and key facts either side.
 * The film is never shown wider than its own 1024 px, so it stays sharp.
 */
export function FilmHero() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    // React does not always write the muted attribute into the server HTML, and Chrome only
    // autoplays muted video, so set it on the element and start playback ourselves.
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute("muted", "");
    const start = () => v.play().catch(() => {});
    start();
    v.addEventListener("canplay", start, { once: true });
    // Resume if the tab was hidden and the browser paused it.
    const onVis = () => { if (!document.hidden && v.paused) v.play().catch(() => {}); };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return (
    <section aria-label="Inside our manufacturing facility" className="tone-fixed relative isolate overflow-hidden bg-violet-deep pb-14 pt-28 md:pb-20 md:pt-32">
      {/* backdrop: violet glow, two soft gold lights, a fine gold dot grid and film grain */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(90%_70%_at_50%_0%,#4a1585_0%,var(--color-violet)_42%,var(--color-violet-deep)_100%)]" />
      <div aria-hidden className="absolute -left-40 top-1/3 -z-10 size-[520px] rounded-full bg-gold/15 blur-[120px] motion-safe:animate-[glowDrift_14s_ease-in-out_infinite_alternate]" />
      <div aria-hidden className="absolute -right-40 bottom-0 -z-10 size-[460px] rounded-full bg-[#b98cf0]/15 blur-[120px] motion-safe:animate-[glowDrift_16s_ease-in-out_infinite_alternate-reverse]" />
      <div aria-hidden className="absolute inset-0 -z-10 opacity-[0.22] [background-image:radial-gradient(rgba(216,185,138,0.55)_1px,transparent_1.2px)] [background-size:26px_26px] [mask-image:radial-gradient(75%_65%_at_50%_45%,transparent_35%,#000_100%)]" />
      <div aria-hidden className="absolute inset-0 -z-10 opacity-[0.07] mix-blend-overlay [background-image:url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22160%22 height=%22160%22><filter id=%22n%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%222%22/></filter><rect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/></svg>')]" />

      <div className="container-x">
        <div className="text-center animate-[filmIn_1.1s_cubic-bezier(0.22,1,0.36,1)_0.15s_both]">
          <p className="inline-flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.32em] text-gold">
            <span aria-hidden className="h-px w-8 bg-gold/60" /> Inside THE CREAMY CO <span aria-hidden className="h-px w-8 bg-gold/60" />
          </p>
          <h2 className="mt-3 font-serif text-[clamp(1.9rem,3.6vw,3.1rem)] font-[420] leading-[1.05] tracking-[-0.025em] text-[#fbf7ef]">
            Watch every batch <em className="font-[380] text-gold" style={{ fontVariationSettings: '"SOFT" 100, "WONK" 1' }}>take shape.</em>
          </h2>
        </div>

        <div className="mt-8 grid items-center gap-8 md:mt-10 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-10">
          {/* left facts (desktop) */}
          <ul className="hidden space-y-9 text-right lg:block animate-[sideIn_1.1s_cubic-bezier(0.22,1,0.36,1)_0.55s_both]">
            {FACTS.slice(0, 2).map((f) => <Fact key={f.k} f={f} align="right" />)}
          </ul>

          {/* the film: capped at its own 1024 px width and at what fits under the heading */}
          <div className="relative mx-auto w-[min(1024px,100%,calc((100svh-300px)*16/9))] min-w-[min(100%,320px)] animate-[filmIn_1.2s_cubic-bezier(0.22,1,0.36,1)_0.35s_both] lg:w-[min(820px,58vw,calc((100svh-300px)*16/9))]">
            {/* gold offset frame and corner ticks */}
            <span aria-hidden className="absolute -inset-3 rounded-[30px] border border-gold/30 md:-inset-4 md:rounded-[36px]" />
            {["-left-5 -top-5 border-l border-t", "-right-5 -top-5 border-r border-t", "-left-5 -bottom-5 border-b border-l", "-bottom-5 -right-5 border-b border-r"].map((c) => (
              <span key={c} aria-hidden className={`absolute hidden size-7 border-gold md:block ${c}`} />
            ))}
            <div className="relative aspect-video overflow-hidden rounded-[22px] bg-black shadow-[0_50px_90px_-35px_rgba(0,0,0,0.75)] ring-1 ring-white/15 md:rounded-[28px]">
              <video
                ref={ref}
                className="absolute inset-0 size-full object-cover"
                src="/images/manufacturing/manufacturing-film.mp4"
                muted
                loop
                playsInline
                autoPlay
                preload="auto"
                aria-hidden
              />
              <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_80px_rgba(23,10,41,0.35)]" />
            </div>
          </div>

          {/* right facts (desktop) */}
          <ul className="hidden space-y-9 lg:block animate-[sideIn_1.1s_cubic-bezier(0.22,1,0.36,1)_0.55s_both]">
            {FACTS.slice(2).map((f) => <Fact key={f.k} f={f} align="left" />)}
          </ul>

          {/* all facts under the film on tablet and mobile */}
          <ul className="grid grid-cols-2 gap-x-6 gap-y-7 pt-4 sm:grid-cols-4 lg:hidden">
            {FACTS.map((f) => <Fact key={f.k} f={f} align="center" />)}
          </ul>
        </div>

        <div className="mt-10 text-center">
          <a href="#process" className="group inline-flex items-center gap-2 text-[12.5px] font-semibold uppercase tracking-[0.18em] text-[#fbf7ef]/80 transition hover:text-white animate-[filmIn_1.2s_cubic-bezier(0.22,1,0.36,1)_0.7s_both]">
            Scroll to explore
            <ChevronDown size={16} className="transition-transform duration-500 group-hover:translate-y-1 motion-safe:animate-bounce" />
          </a>
        </div>
      </div>
    </section>
  );
}

const FACTS = [
  { k: "35–40%", l: "Organic cream", d: "in every batch" },
  { k: "100%", l: "Pure milk base", d: "no shortcuts in the mix" },
  { k: "5", l: "Core machines", d: "pasteurizer to freezer" },
  { k: "3", l: "Pack sizes", d: "100 ml · 1 L · 4 L" },
];

function Fact({ f, align }: { f: (typeof FACTS)[number]; align: "left" | "right" | "center" }) {
  const side = align === "right" ? "items-end" : align === "left" ? "items-start" : "items-center text-center";
  return (
    <li className={`flex flex-col ${side}`}>
      <span aria-hidden className={`mb-3 h-px w-10 bg-gradient-to-r ${align === "right" ? "from-transparent to-gold" : "from-gold to-transparent"}`} />
      <span className="font-serif text-[clamp(2rem,3vw,2.9rem)] font-[400] leading-none tracking-[-0.03em] text-[#fbf7ef]">{f.k}</span>
      <span className="mt-2 text-[11.5px] font-bold uppercase tracking-[0.22em] text-gold">{f.l}</span>
      <span className="mt-1 text-[13px] text-[#fbf7ef]/60">{f.d}</span>
    </li>
  );
}
