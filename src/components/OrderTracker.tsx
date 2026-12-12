"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Check, Package, ChefHat, Bike, Home, CreditCard, ClipboardCheck, PackageCheck } from "lucide-react";
import clsx from "clsx";

const FLOW = [
  { s: "Order Placed", icon: ClipboardCheck },
  { s: "Payment Confirmed", icon: CreditCard },
  { s: "Order Accepted", icon: Check },
  { s: "Preparing", icon: ChefHat },
  { s: "Ready for Dispatch", icon: PackageCheck },
  { s: "Out for Delivery", icon: Bike },
  { s: "Delivered", icon: Home },
];

export function OrderTracker({ status, paymentStatus }: { status: string; paymentStatus: string }) {
  const router = useRouter();
  // While the payment is being confirmed by Razorpay, refresh every 4s (for up to ~2 min).
  useEffect(() => {
    if (paymentStatus !== "pending") return;
    let n = 0;
    const t = setInterval(() => {
      if (++n > 30) return clearInterval(t);
      router.refresh();
    }, 4000);
    return () => clearInterval(t);
  }, [paymentStatus, router]);

  const terminal = ["Cancelled", "Payment Failed", "Refund Initiated", "Refunded"].includes(status);
  const idx = FLOW.findIndex((f) => f.s === status);
  if (terminal)
    return (
      <div className="rounded-3xl bg-ivory p-6">
        <p className="eyebrow">Status</p>
        <p className="mt-2 font-serif text-3xl text-cocoa">{status}</p>
      </div>
    );
  return (
    <div className="relative">
      <div className="absolute bottom-6 left-[19px] top-6 w-px bg-navy/10 md:bottom-auto md:left-[7%] md:right-[7%] md:top-[19px] md:h-px md:w-auto" />
      {/* progress: vertical on mobile, horizontal on desktop */}
      <div className="absolute bottom-6 left-[19px] top-6 w-px md:hidden">
        <motion.div className="w-px bg-gold" initial={{ height: 0 }} animate={{ height: `${(Math.max(idx, 0) / (FLOW.length - 1)) * 100}%` }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }} />
      </div>
      <div className="absolute left-[7%] right-[7%] top-[19px] hidden h-px md:block">
        <motion.div className="h-px bg-gold" initial={{ width: 0 }} animate={{ width: `${(Math.max(idx, 0) / (FLOW.length - 1)) * 100}%` }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }} />
      </div>
      <ol className="relative grid gap-6 md:grid-cols-7 md:gap-2">
        {FLOW.map((f, i) => {
          const done = i <= idx;
          const current = i === idx;
          return (
            <motion.li key={f.s} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="flex items-center gap-4 md:flex-col md:text-center">
              <span className={clsx("relative grid size-10 shrink-0 place-items-center rounded-full", done ? "bg-navy text-gold" : "border border-navy/15 bg-cream text-navy/30")}>
                {current && <motion.span className="absolute inset-0 rounded-full border-2 border-gold" animate={{ scale: [1, 1.35], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 1.6 }} />}
                <f.icon size={17} />
              </span>
              <span className={clsx("text-xs font-semibold", done ? "text-navy" : "text-navy/40")}>{f.s}</span>
            </motion.li>
          );
        })}
      </ol>
      {paymentStatus === "pending" && <p className="mt-6 flex items-center gap-2 text-sm text-cocoa"><Package size={16} /> Waiting for payment confirmation from Razorpay…</p>}
    </div>
  );
}
