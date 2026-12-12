"use client";
import { motion } from "framer-motion";
import { inr } from "@/lib/site";

export function FadeIn({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className={className}>
      {children}
    </motion.div>
  );
}

/** 14-day revenue bars that grow in, with a hover label. */
export function RevenueBars({ days, max }: { days: { d: string; revenue: number; orders: number }[]; max: number }) {
  return (
    <div className="mt-6 flex h-52 items-end gap-1.5 md:gap-2" role="img" aria-label="Revenue by day">
      {days.map((d, i) => (
        <div key={d.d} className="group relative flex h-full flex-1 flex-col items-center justify-end gap-2">
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: `${Math.max((d.revenue / max) * 100, d.revenue ? 3 : 1.5)}%` }}
            transition={{ delay: 0.15 + i * 0.03, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className={`w-full rounded-t-lg ${d.revenue ? "bg-gradient-to-t from-[#5b21b6] to-[#a78bfa] group-hover:from-[#e2a93b] group-hover:to-[#f3d9a4]" : "bg-[#ebe7f2]"} transition-colors`}
          />
          <span className="text-[10px] font-medium text-navy/40">{d.d.slice(8)}</span>
          <span className="pointer-events-none absolute -top-9 z-10 hidden whitespace-nowrap rounded-lg bg-[#1d1530] px-2.5 py-1 text-[11px] font-semibold text-white shadow-lg group-hover:block">
            {inr(d.revenue)} · {d.orders} order{d.orders === 1 ? "" : "s"}
          </span>
        </div>
      ))}
    </div>
  );
}
