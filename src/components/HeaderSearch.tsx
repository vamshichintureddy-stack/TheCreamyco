"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Search, X, ChevronRight, History, TrendingUp } from "lucide-react";
import clsx from "clsx";
import { CUPS } from "@/lib/cup-photos";

const title = (s: string) => s.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
const FLAVOURS = CUPS.map((slug) => ({ slug, name: title(slug), src: `/images/cups/${slug}.webp` }));
// Other names people type for the same flavour.
const ALSO: Record<string, string> = { pista: "pistachio", seethapal: "sitaphal custard apple", chikku: "sapota chiku", "kaju-kismis": "cashew raisin kishmish", "tender-coconut": "coconut", "black-currant": "blackcurrant", "tutti-frutti": "tutty fruity" };
const TRENDING = ["Kala Jamun", "Raj Bhog", "Butterscotch", "Seethapal", "Chocolate"];
const RECENT_KEY = "tcc-recent-searches";

function readRecent(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]").slice(0, 5);
  } catch {
    return [];
  }
}

/**
 * Search that opens inside the navbar: one clean input, with a dropdown right under it
 * listing recent searches, trending flavours and live matches with the cup photo.
 */
export function HeaderSearch({ onClose, light = false }: { onClose: () => void; light?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState<string[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);

  const t = q.trim().toLowerCase();
  const results = useMemo(
    () => (t ? FLAVOURS.filter((f) => `${f.name} ${ALSO[f.slug] ?? ""}`.toLowerCase().includes(t)).slice(0, 6) : []),
    [t]
  );

  useEffect(() => {
    setRecent(readRecent());
    input.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const onDown = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) onClose();
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [onClose]);
  useEffect(() => setActive(0), [t]);

  function go(term: string) {
    const v = term.trim();
    if (!v) return;
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify([v, ...readRecent().filter((r) => r.toLowerCase() !== v.toLowerCase())].slice(0, 5)));
    } catch {}
    router.push(`/products?q=${encodeURIComponent(v)}`);
    onClose();
  }
  function clearRecent() {
    try {
      localStorage.removeItem(RECENT_KEY);
    } catch {}
    setRecent([]);
  }

  return (
    <div ref={box} className="relative min-w-0 flex-1 md:max-w-[620px]">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          go(results[active]?.name ?? q);
        }}
        className={clsx(
          "flex h-11 items-center gap-2.5 rounded-full border pl-4 pr-1.5 transition",
          light ? "border-white/25 bg-white/10 text-white" : "border-ink/12 bg-card text-ink shadow-[inset_0_1px_2px_rgba(36,18,61,0.06)] focus-within:border-toffee/50 focus-within:ring-4 focus-within:ring-toffee/10"
        )}
      >
        <Search size={18} className={light ? "text-white/80" : "text-toffee"} aria-hidden />
        <input
          ref={input}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
          }}
          aria-label="Search for a flavour"
          autoComplete="off"
          enterKeyHint="search"
          placeholder="Search for a flavour…"
          className={clsx("h-full min-w-0 flex-1 bg-transparent text-[15px] focus:outline-none", light ? "placeholder:text-white/60" : "placeholder:text-ink/40")}
        />
        <button
          type="button"
          onClick={() => (q ? (setQ(""), input.current?.focus()) : onClose())}
          className={clsx("grid size-8 shrink-0 place-items-center rounded-full transition", light ? "hover:bg-white/15" : "text-ink/50 hover:bg-ink/6 hover:text-ink")}
          aria-label={q ? "Clear search" : "Close search"}
        >
          <X size={17} />
        </button>
      </form>

      {/* dropdown: fixed to the screen width on phones, hangs under the input on larger screens */}
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-3 top-[76px] z-10 max-h-[calc(100svh-96px)] overflow-y-auto rounded-2xl border border-ink/10 bg-card text-ink shadow-[0_24px_60px_-20px_rgba(36,18,61,0.45)] md:absolute md:inset-x-0 md:top-[calc(100%+12px)] md:max-h-[70vh]"
      >
        {t ? (
          results.length ? (
            <ul className="py-2" role="listbox" aria-label="Matching flavours">
              {results.map((f, i) => (
                <li key={f.slug} role="option" aria-selected={i === active}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(f.name)}
                    className={clsx("flex w-full items-center gap-3.5 px-4 py-2.5 text-left transition", i === active ? "bg-ink/[0.05]" : "")}
                  >
                    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-ivory">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={f.src} alt="" className="h-10 w-10 object-contain" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold"><Highlight text={f.name} q={t} /></span>
                      <span className="text-[12.5px] text-ink/50">Ice cream · Cup, 1 L tub, 4 L box</span>
                    </span>
                    <ChevronRight size={16} className="shrink-0 text-ink/30" />
                  </button>
                </li>
              ))}
              <li className="mt-1 border-t border-ink/8 px-4 pt-2.5 pb-1">
                <button type="button" onClick={() => go(q)} className="flex w-full items-center gap-2 py-1.5 text-[14px] font-semibold text-toffee">
                  <Search size={15} /> See all results for “{q.trim()}”
                </button>
              </li>
            </ul>
          ) : (
            <div className="px-5 py-8 text-center">
              <p className="font-semibold">No flavour called “{q.trim()}”</p>
              <p className="mt-1 text-[13.5px] text-ink/55">Try a different spelling, or browse the full menu.</p>
              <Link href="/products" onClick={onClose} className="mt-4 inline-flex items-center gap-1 text-[14px] font-semibold text-toffee">See all flavours <ChevronRight size={15} /></Link>
            </div>
          )
        ) : (
          <div className="py-3">
            {recent.length > 0 && (
              <section className="px-4 pb-2">
                <div className="flex items-center justify-between py-1.5">
                  <h3 className="font-sans text-[12px] font-bold uppercase tracking-[0.14em] text-ink/45">Recent searches</h3>
                  <button type="button" onClick={clearRecent} className="text-[12.5px] font-semibold text-toffee">Clear</button>
                </div>
                <ul>
                  {recent.map((r) => (
                    <li key={r}>
                      <button type="button" onClick={() => go(r)} className="flex w-full items-center gap-3 rounded-lg px-1 py-2 text-left text-[14.5px] transition hover:bg-ink/[0.04]">
                        <History size={16} className="text-ink/40" /> {r}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section className={clsx("px-4", recent.length > 0 && "border-t border-ink/8 pt-3")}>
              <h3 className="flex items-center gap-1.5 py-1.5 font-sans text-[12px] font-bold uppercase tracking-[0.14em] text-ink/45">
                <TrendingUp size={14} /> Trending flavours
              </h3>
              <ul className="flex gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar">
                {TRENDING.map((name) => {
                  const f = FLAVOURS.find((x) => x.name === name)!;
                  return (
                    <li key={name} className="shrink-0">
                      <button type="button" onClick={() => go(name)} className="group flex w-[92px] flex-col items-center gap-1.5 rounded-xl p-2 text-center transition hover:bg-ink/[0.04]">
                        <span className="grid size-16 place-items-center rounded-full bg-ivory">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={f.src} alt="" className="h-12 w-12 object-contain transition-transform duration-300 group-hover:scale-110" />
                        </span>
                        <span className="text-[12.5px] font-semibold leading-tight">{name}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        )}
      </motion.div>
    </div>
  );
}

/** Bolds the part of the name that matches what was typed. */
function Highlight({ text, q }: { text: string; q: string }) {
  const i = text.toLowerCase().indexOf(q);
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-transparent text-toffee">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}
