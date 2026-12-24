"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { BellRing, Check, Loader2 } from "lucide-react";
import clsx from "clsx";

/**
 * Greys out the picture and puts an "Out of stock" label over it.
 * Put it inside a `relative` image box. The product stays on the page but can't be ordered.
 */
export function SoldOutStamp({ size = "md", note = "Back soon" }: { size?: "sm" | "md" | "lg"; note?: string }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[2] grid place-items-center bg-deep/50 backdrop-grayscale-[0.85]">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className={clsx(
          "rounded-md bg-deep/85 text-center font-semibold text-ink",
          size === "sm" && "px-2.5 py-1 text-[13px] ",
          size === "md" && "px-4 py-1.5 text-[15px] ",
          size === "lg" && "px-6 py-3 text-[22px]"
        )}
      >
        Out of stock
        {note && size !== "sm" && <span className={clsx("block font-medium text-ink/70", size === "lg" ? "text-[13px]" : "text-[12px]")}>{note}</span>}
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
        <button disabled={state === "busy"} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-cta px-5 text-[13.5px] font-semibold text-oncta transition hover:bg-white disabled:opacity-60">
          {state === "busy" && <Loader2 size={14} className="animate-spin" />} Notify me
        </button>
      </div>
      {err && <p className="mt-2 text-[12.5px] text-berry">{err}</p>}
    </form>
  );
}
