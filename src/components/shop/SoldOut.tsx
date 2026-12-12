"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { BellRing, Check, Loader2 } from "lucide-react";
import clsx from "clsx";

/**
 * Greys out the picture and lays a rubber-stamp "Out of stock" mark over it.
 * Put it inside a `relative` image box. The product stays on the page but can't be ordered.
 */
export function SoldOutStamp({ size = "md", note = "Back soon" }: { size?: "sm" | "md" | "lg"; note?: string }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[2] grid place-items-center bg-white/45 backdrop-grayscale-[0.85]">
      <motion.div
        initial={{ scale: 1.6, opacity: 0, rotate: -4 }}
        animate={{ scale: 1, opacity: 1, rotate: -12 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        className={clsx(
          "rounded-[10px] border-[3px] border-double border-[#b3363b] bg-white/80 text-center font-extrabold uppercase text-[#b3363b] shadow-[0_6px_18px_-8px_rgba(179,54,59,0.5)]",
          size === "sm" && "px-2.5 py-1 text-[11px] tracking-[0.14em]",
          size === "md" && "px-4 py-1.5 text-[15px] tracking-[0.16em]",
          size === "lg" && "px-6 py-2.5 text-[26px] tracking-[0.18em]"
        )}
      >
        Out of stock
        {note && size !== "sm" && <span className={clsx("block font-bold normal-case tracking-normal text-[#b3363b]/80", size === "lg" ? "text-[13px]" : "text-[10.5px]")}>{note}</span>}
      </motion.div>
    </div>
  );
}

/** "Email me when it's back" form for a sold-out product. */
export function NotifyWhenBack({ productId, name, className }: { productId: string; name: string; className?: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setState("busy");
    try {
      const r = await fetch("/api/stock-alerts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId, email }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Couldn't save that. Please try again.");
      setState("done");
    } catch (e) { setErr((e as Error).message); setState("idle"); }
  }
  if (state === "done")
    return (
      <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={clsx("flex items-center gap-2 rounded-2xl bg-mint/70 p-4 text-[14px] font-semibold text-leaf", className)}>
        <Check size={17} /> We&apos;ll email you as soon as {name} is back.
      </motion.p>
    );
  return (
    <form onSubmit={submit} className={clsx("rounded-2xl border border-dashed border-ink/25 bg-card/60 p-4", className)}>
      <p className="flex items-center gap-2 text-[14px] font-semibold"><BellRing size={16} className="text-toffee" /> Sold out right now. Get an email when it&apos;s back?</p>
      <div className="mt-3 flex gap-2">
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" aria-label="Your email" className="field !py-2.5" />
        <button disabled={state === "busy"} className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-5 text-[13.5px] font-semibold text-butter transition hover:bg-black disabled:opacity-60">
          {state === "busy" && <Loader2 size={14} className="animate-spin" />} Notify me
        </button>
      </div>
      {err && <p className="mt-2 text-[12.5px] text-berry">{err}</p>}
    </form>
  );
}
