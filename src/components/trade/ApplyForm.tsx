"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Copy, Loader2 } from "lucide-react";
import { BUSINESS_TYPES, MONTHLY_VOLUMES, type TradeKind } from "@/lib/trade-shared";
import { WaButton } from "../WhatsApp";
import { waDistributor } from "@/lib/wa";

export function ApplyForm({ kind }: { kind: TradeKind }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [id, setId] = useState("");
  const [copied, setCopied] = useState(false);
  const done = useRef<HTMLDivElement>(null);
  // The page gets much shorter once the form is replaced, so bring the application ID into view.
  useEffect(() => { if (id) done.current?.scrollIntoView({ block: "center" }); }, [id]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const d = Object.fromEntries(new FormData(e.currentTarget));
      const r = await fetch("/api/trade/apply", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...d, kind }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Couldn't send your application. Please try again or call us.");
      setId(j.applicationId || "received");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (id)
    return (
      <div ref={done} className="py-6 text-center" role="status">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-leaf/10 text-leaf"><Check size={26} /></span>
        <h3 className="mt-5 text-[28px] font-medium leading-tight">We have your application.</h3>
        <p className="mt-2 text-[15px] text-ink/65">Your application ID</p>
        <button
          type="button"
          onClick={() => { navigator.clipboard?.writeText(id).then(() => setCopied(true)).catch(() => {}); }}
          className="mt-3 inline-flex items-center gap-3 rounded-xl border border-ink/15 bg-butter px-6 py-4 text-[24px] font-bold tracking-[0.08em] transition hover:border-ink/40"
          aria-label={`Copy application ID ${id}`}
        >
          {id} {copied ? <Check size={18} className="text-leaf" /> : <Copy size={18} className="text-ink/45" />}
        </button>
        <p className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-ink/65">Please save this ID. You&apos;ll need it with your mobile number to check your status or answer our questions.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href={`/application-status?id=${id}`} className="btn-primary">Check my status</Link>
          <WaButton text={waDistributor(id)}>Ask on WhatsApp</WaButton>
        </div>
      </div>
    );

  const F = ({ n, label, wide, ...r }: { n: string; label: string; wide?: boolean } & React.InputHTMLAttributes<HTMLInputElement>) => (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label className="label" htmlFor={`ap-${n}`}>{label}</label>
      <input id={`ap-${n}`} name={n} className="field" required {...r} />
    </div>
  );
  return (
    <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
      {F({ n: "fullName", label: "Full name", autoComplete: "name", minLength: 2, maxLength: 80 })}
      {F({ n: "businessName", label: "Business name", autoComplete: "organization", minLength: 2, maxLength: 120 })}
      {F({ n: "mobile", label: "Mobile number", inputMode: "numeric", autoComplete: "tel-national", pattern: "[6-9][0-9]{9}", title: "10-digit mobile number", maxLength: 10 })}
      {F({ n: "email", label: "Email", type: "email", autoComplete: "email", maxLength: 120 })}
      {F({ n: "city", label: "City", autoComplete: "address-level2", maxLength: 80 })}
      {F({ n: "area", label: "Area", maxLength: 120 })}
      {F({ n: "pincode", label: "PIN code", inputMode: "numeric", autoComplete: "postal-code", pattern: "[1-9][0-9]{5}", title: "6-digit PIN code", maxLength: 6 })}
      <div>
        <label className="label" htmlFor="ap-type">Business type</label>
        <select id="ap-type" name="businessType" required defaultValue={kind === "distributor" ? "Distributor / wholesaler" : ""} className="field">
          <option value="" disabled>Choose one</option>
          {BUSINESS_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="ap-vol">Expected monthly order</label>
        <select id="ap-vol" name="expectedMonthly" required defaultValue="" className="field">
          <option value="" disabled>Choose one</option>
          {MONTHLY_VOLUMES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      {F({ n: "gst", label: "GST number (optional)", required: false, maxLength: 15, autoCapitalize: "characters", placeholder: "15 characters" })}
      <div className="sm:col-span-2">
        <label className="label" htmlFor="ap-address">Business address</label>
        <textarea id="ap-address" name="address" required minLength={8} maxLength={400} rows={3} autoComplete="street-address" className="field" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="ap-msg">Anything else we should know (optional)</label>
        <textarea id="ap-msg" name="message" maxLength={1000} rows={3} className="field" placeholder={kind === "distributor" ? "Areas you cover, cold storage, vehicles…" : "Flavours you're interested in, freezer space…"} />
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {error && <p className="rounded-xl border border-berry/20 bg-berry/[0.06] px-4 py-3 text-[14px] text-berry sm:col-span-2" role="alert">{error}</p>}
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button className="btn-primary !px-8 !py-4" disabled={busy}>{busy ? <Loader2 size={16} className="animate-spin" /> : null} Send my application {!busy && <ArrowRight size={16} />}</button>
        <p className="text-[13px] text-ink/55">We use these details only to review your application. See our <Link href="/policies/privacy" className="underline">privacy policy</Link>.</p>
      </div>
    </form>
  );
}
