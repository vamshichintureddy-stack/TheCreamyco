"use client";
import { useEffect, useState } from "react";
import { Loader2, Star } from "lucide-react";
import { shrinkImage } from "@/lib/shrink-image";

type P = { product: string; name: string };

/** Shown on a delivered order: one short review for each flavour in it. */
export function ReviewOrder({ order, k, items, customer }: { order: string; k?: string; items: P[]; customer: string }) {
  const [done, setDone] = useState<string[] | null>(null);
  const [open, setOpen] = useState("");
  const list = items.filter((x, i) => items.findIndex((y) => y.product === x.product) === i);
  useEffect(() => {
    fetch(`/api/reviews?${new URLSearchParams({ order, ...(k ? { k } : {}) })}`).then((r) => (r.ok ? r.json() : { reviewed: [] })).then((j) => setDone(j.reviewed.map((x: P) => x.product))).catch(() => setDone([]));
  }, [order, k]);
  if (!done) return null;
  return (
    <section className="mt-8 rounded-xl border border-ink/10 bg-surface p-6 md:p-8" aria-label="Review your order">
      <h2 className="text-[26px] font-medium">How was it?</h2>
      <p className="mt-1 text-[15px] text-ink/65">Your review helps other people choose. We read each one before it goes on the website.</p>
      <ul className="mt-5 divide-y divide-ink/10 border-t border-ink/10">
        {list.map((i) => (
          <li key={i.product} className="py-4">
            <div className="flex items-center justify-between gap-4">
              <span className="font-serif text-[19px] font-medium">{i.name}</span>
              {done.includes(i.product) ? <span className="text-[14px] font-semibold text-leaf">Thank you for your review</span> : open !== i.product && <button onClick={() => setOpen(i.product)} className="btn-ghost !px-5 !py-2.5">Write a review</button>}
            </div>
            {open === i.product && !done.includes(i.product) && <Form order={order} k={k} product={i.product} customer={customer} onDone={() => { setDone([...done, i.product]); setOpen(""); }} />}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Form({ order, k, product, customer, onDone }: { order: string; k?: string; product: string; customer: string; onDone: () => void }) {
  const [rating, setRating] = useState(0);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="mt-4 grid gap-4 sm:max-w-xl"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!rating) return setErr("Choose a star rating.");
        setErr("");
        setBusy(true);
        try {
          const src = new FormData(e.currentTarget);
          const fd = new FormData();
          for (const [a, b] of Object.entries({ order, product, rating: String(rating), text: String(src.get("text")), name: String(src.get("name")), ...(k ? { k } : {}) })) fd.append(a, b);
          for (const f of (src.getAll("photos") as File[]).filter((f) => f.size).slice(0, 3)) fd.append("photos", await shrinkImage(f, 1400));
          const r = await fetch("/api/reviews", { method: "POST", body: fd });
          const j = await r.json().catch(() => ({}));
          if (!r.ok) throw new Error(j.error || "Couldn't send your review. Please try again.");
          onDone();
        } catch (e) { setErr((e as Error).message); setBusy(false); }
      }}
    >
      <div role="radiogroup" aria-label="Star rating" className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setRating(n)} className="grid size-11 place-items-center text-[#e9b45c]"><Star size={28} className={n <= rating ? "fill-current" : "opacity-35"} /></button>
        ))}
      </div>
      <div><label className="label" htmlFor={`rv-t-${product}`}>Your review</label><textarea id={`rv-t-${product}`} name="text" required minLength={10} maxLength={1000} rows={4} className="field" /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor={`rv-n-${product}`}>Name to show</label><input id={`rv-n-${product}`} name="name" required minLength={2} maxLength={60} defaultValue={customer} className="field" /></div>
        <div><label className="label" htmlFor={`rv-p-${product}`}>Photos (optional, up to 3)</label><input id={`rv-p-${product}`} name="photos" type="file" accept="image/*" multiple className="field !py-2.5 text-[13px]" /></div>
      </div>
      {err && <p className="text-[14px] text-berry" role="alert">{err}</p>}
      <button className="btn-primary justify-self-start" disabled={busy}>{busy && <Loader2 size={16} className="animate-spin" />} Send review</button>
    </form>
  );
}
