"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Loader2, ArrowRight } from "lucide-react";
import clsx from "clsx";

const WEB3FORMS_ACCESS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY ?? "";

const TYPES = [
  ["general", "General enquiry"],
  ["quote", "Request a quote"],
  ["bulk", "Bulk order"],
  ["wholesale", "Wholesale supply"],
  ["distributor", "Become a distributor"],
  ["partnership", "Business partnership"],
  ["catering", "Catering / event"],
] as const;

export function EnquiryForm({ defaultType = "general", dark = false, lockType = false }: { defaultType?: string; dark?: boolean; lockType?: boolean }) {
  const [type, setType] = useState(defaultType);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const showEvent = type === "catering";
  const showCompany = ["wholesale", "distributor", "partnership", "quote", "bulk"].includes(type);
  const showQty = ["bulk", "wholesale", "quote", "catering"].includes(type);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setState("sending");
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (data.website) {
      setState("done");
      return;
    }

    const typeLabel = TYPES.find(([v]) => v === type)?.[1] ?? type;

    const web3Promise = fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: `THE CREAMY CO: ${typeLabel} from ${data.name}`,
        from_name: "THE CREAMY CO Website",
        enquiry_type: typeLabel,
        name: data.name,
        mobile: data.mobile,
        email: data.email || undefined,
        city: data.city || undefined,
        company: data.company || undefined,
        eventDate: data.eventDate || undefined,
        guests: data.guests || undefined,
        quantity: data.quantity || undefined,
        message: data.message || "(No message)",
      }),
    }).then((r) => r.json()).catch(() => null);

    const dbPromise = fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, type }),
    }).catch(() => null);

    try {
      // The enquiry has reached us if either our own system or the email service took it.
      const [w3, db] = await Promise.all([web3Promise, dbPromise]);
      if (!w3?.success && !db?.ok) {
        const why = await db?.json().catch(() => null);
        setError(why?.error || "Couldn't send your enquiry. Please call us instead.");
        setState("idle");
        return;
      }
      setState("done");
    } catch {
      setError("Couldn't send your enquiry. Please call us instead.");
      setState("idle");
    }
  }

  const f = clsx(
    "field",
    dark ? "!border-ink/15 !bg-ink/[0.06] !text-ink placeholder:!text-ink/35 focus:!border-gold focus:!ring-gold/25" : "!rounded-lg !border-ink/15 !bg-card/80 !text-ink placeholder:!text-ink/35 focus:!border-ink focus:!ring-toffee/15"
  );
  const l = clsx("label", dark ? "!text-ink/65" : "!text-ink/60");

  return (
    <AnimatePresence mode="wait">
      {state === "done" ? (
        <motion.div
          key="done"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className={clsx("rounded-2xl p-10 text-center", dark ? "border border-ink/15 bg-ink/[0.04] text-ink" : "bg-paper-deep/60 text-ink")}
        >
          <CheckCircle2 className="mx-auto text-toffee" size={44} strokeWidth={1.4} />
          <h3 className="mt-4 font-serif text-3xl">Thank you.</h3>
          <p className={clsx("mt-2", dark ? "text-ink/75" : "text-ink/65")}>
            Your enquiry has reached our team. We'll be in touch soon.
          </p>
          <button
            type="button"
            onClick={() => setState("idle")}
            className={clsx("mt-6 text-xs font-semibold underline underline-offset-4", dark ? "text-gold" : "text-ink")}
          >
            Send another enquiry
          </button>
        </motion.div>
      ) : (
        <motion.form key="form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2" exit={{ opacity: 0 }}>
          {!lockType && (
            <div className="sm:col-span-2">
              <span className={l}>I'm interested in</span>
              <div className="flex flex-wrap gap-2">
                {TYPES.map(([v, label]) => (
                  <button
                    type="button"
                    key={v}
                    onClick={() => setType(v)}
                    className={clsx(
                      "rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all duration-200",
                      type === v
                        ? dark
                          ? "border-gold bg-gold text-oncta shadow-sm"
                          : "border-ink bg-ink text-butter shadow-sm"
                        : dark
                          ? "border-ink/20 bg-ink/[0.03] text-ink/75 hover:border-gold/60 hover:text-ink"
                          : "border-ink/15 bg-card/70 text-ink/70 hover:border-ink/40"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div>
            <label className={l} htmlFor="eq-name">Name *</label>
            <input id="eq-name" name="name" required minLength={2} className={f} autoComplete="name" placeholder="Your full name" />
          </div>
          <div>
            <label className={l} htmlFor="eq-mobile">Mobile *</label>
            <input id="eq-mobile" name="mobile" required pattern="[6-9][0-9]{9}" title="10-digit mobile number" inputMode="numeric" className={f} autoComplete="tel-national" placeholder="10-digit mobile" />
          </div>
          <div>
            <label className={l} htmlFor="eq-email">Email</label>
            <input id="eq-email" name="email" type="email" className={f} autoComplete="email" placeholder="you@example.com" />
          </div>
          <div>
            <label className={l} htmlFor="eq-city">City / Area</label>
            <input id="eq-city" name="city" className={f} placeholder="Hyderabad / Telangana" />
          </div>
          {showCompany && (
            <div className="sm:col-span-2">
              <label className={l} htmlFor="eq-company">Business name</label>
              <input id="eq-company" name="company" className={f} placeholder="Store, café, hotel, or company name" />
            </div>
          )}
          {showEvent && (
            <>
              <div>
                <label className={l} htmlFor="eq-date">Event date</label>
                <input id="eq-date" name="eventDate" type="date" className={f} />
              </div>
              <div>
                <label className={l} htmlFor="eq-guests">Expected guests</label>
                <input id="eq-guests" name="guests" inputMode="numeric" className={f} placeholder="e.g. 250" />
              </div>
            </>
          )}
          {showQty && (
            <div className="sm:col-span-2">
              <label className={l} htmlFor="eq-qty">Quantity / packs needed</label>
              <input id="eq-qty" name="quantity" placeholder="e.g. 20 × 4-litre tubs, or 500 cups" className={f} />
            </div>
          )}
          <div className="sm:col-span-2">
            <label className={l} htmlFor="eq-msg">Message</label>
            <textarea id="eq-msg" name="message" rows={3} className={f} placeholder="Tell us about your requirement…" />
          </div>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
          {error && <p className="text-sm text-berry sm:col-span-2" role="alert">{error}</p>}
          <div className="pt-1 sm:col-span-2">
            <button disabled={state === "sending"} className={clsx("group inline-flex items-center gap-2 rounded-lg px-7 py-3.5 text-[14px] font-semibold transition disabled:opacity-60"," bg-cta text-oncta hover:bg-white")}>
              {state === "sending" ? <Loader2 size={16} className="animate-spin" /> : null}
              <span>Send enquiry</span>
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
