"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Calendar, MapPin, Play } from "lucide-react";
import clsx from "clsx";
import type { EventDTO } from "@/lib/queries";

const TABS: [string, string][] = [
  ["All", "Everything"],
  ["Wedding", "Weddings"],
  ["Birthday", "Birthdays"],
  ["Corporate", "Corporate"],
  ["Private Celebration", "Private"],
  ["Products", "Products"],
  ["Manufacturing", "Kitchen"],
  ["Videos", "Video"],
];

const TILTS = ["-rotate-[1.4deg]", "rotate-[1deg]", "-rotate-[0.6deg]", "rotate-[1.6deg]", "rotate-[0.4deg]", "-rotate-[1.8deg]"];

export function GalleryGrid({ events }: { events: EventDTO[] }) {
  const [tab, setTab] = useState("All");
  const [open, setOpen] = useState<EventDTO | null>(null);
  const closeRef = useRef(() => setOpen(null));
  const list = events.filter((e) => (tab === "All" ? true : tab === "Videos" ? !!e.video : e.category === tab));

  useEffect(() => {
    if (!open) return;
    const onKey = (ev: KeyboardEvent) => ev.key === "Escape" && closeRef.current();
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <div className="no-scrollbar -mx-5 flex gap-1 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Filter photos">
        {TABS.map(([v, label]) => {
          const on = tab === v;
          const n = v === "All" ? events.length : v === "Videos" ? events.filter((e) => e.video).length : events.filter((e) => e.category === v).length;
          return (
            <button
              key={v}
              role="tab"
              aria-selected={on}
              onClick={() => setTab(v)}
              className={clsx(
                "relative shrink-0 whitespace-nowrap px-3 py-2 text-[14px] font-medium transition-colors",
                on ? "text-ink" : "text-ink/55 hover:text-ink"
              )}
            >
              {label}
              <sup className="ml-0.5 text-[10px] text-toffee">{n}</sup>
              {on && <motion.span layoutId="gallery-tab" className="absolute inset-x-3 -bottom-0.5 h-[2px] bg-ink" />}
            </button>
          );
        })}
      </div>

      {list.length ? (
        <div className="mt-12 columns-1 gap-8 sm:columns-2 lg:columns-3">
          <AnimatePresence mode="popLayout">
            {list.map((e, i) => (
              <motion.button
                layout
                key={e._id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                onClick={() => setOpen(e)}
                className={clsx(
                  "group relative mb-10 block w-full break-inside-avoid bg-surface p-3 pb-14 text-left shadow-[0_1px_2px_rgba(42,30,23,0.12),0_20px_40px_-22px_rgba(42,30,23,0.45)] transition-transform duration-500 hover:rotate-0 hover:scale-[1.015]",
                  TILTS[i % TILTS.length]
                )}
              >
                <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-[-3deg] bg-[#e9dcc0]/85 shadow-[0_1px_2px_rgba(42,30,23,0.15)]" />
                <div className="relative overflow-hidden bg-paper-deep">
                  {e.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={e.images[0]} alt={e.name} loading="lazy" className="w-full" />
                  ) : e.video ? (
                    <video src={e.video} muted playsInline className="w-full" />
                  ) : (
                    <div className="aspect-[4/3]" />
                  )}
                  {e.video && (
                    <span className="absolute left-3 top-3 grid size-9 place-items-center rounded-full bg-ink/80 text-butter">
                      <Play size={14} />
                    </span>
                  )}
                </div>
                <span className="absolute bottom-3 left-4 right-4 flex items-baseline justify-between gap-3">
                  <span className="hand truncate text-[24px] leading-none text-ink/80">{e.name}</span>
                  <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.14em] text-toffee">{e.category}</span>
                </span>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="relative mx-auto mt-14 max-w-xl -rotate-[0.8deg] border-2 border-dashed border-ink/25 bg-surface/70 px-8 py-12 text-center">
          <p className="hand text-[34px] leading-none text-toffee">nothing pinned here yet</p>
          <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-ink/65">
            Photos and videos for this one will go up as soon as our team adds them.
          </p>
        </div>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[80] overflow-y-auto bg-ink/85 p-4 backdrop-blur md:p-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
            role="dialog"
            aria-modal="true"
            aria-label={open.name}
          >
            <motion.div
              initial={{ y: 30, rotate: -1 }}
              animate={{ y: 0, rotate: 0 }}
              className="mx-auto max-w-5xl bg-surface p-6 text-ink shadow-2xl md:p-10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="eyebrow !text-toffee">{open.category}</p>
                  <h2 className="mt-2 font-serif text-[clamp(2rem,4vw,3rem)] font-[440] leading-tight tracking-[-0.02em]">{open.name}</h2>
                  <p className="mt-2 flex flex-wrap gap-4 text-sm text-ink/60">
                    {open.date && (
                      <span className="flex items-center gap-1">
                        <Calendar size={14} /> {new Date(open.date).toLocaleDateString("en-IN", { dateStyle: "long" })}
                      </span>
                    )}
                    {(open.venue || open.location) && (
                      <span className="flex items-center gap-1">
                        <MapPin size={14} /> {[open.venue, open.location].filter(Boolean).join(", ")}
                      </span>
                    )}
                  </p>
                </div>
                <button onClick={() => setOpen(null)} className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-butter" aria-label="Close">
                  <X size={18} />
                </button>
              </div>
              {open.description && <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-ink/75">{open.description}</p>}
              {open.video && <video src={open.video} controls className="mt-6 w-full" />}
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {open.images.map((src) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={src} src={src} alt={open.name} className="w-full" loading="lazy" />
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
