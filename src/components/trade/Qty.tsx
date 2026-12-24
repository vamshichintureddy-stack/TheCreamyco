"use client";
import { Minus, Plus } from "lucide-react";
import { useEffect, useState } from "react";

/** Quantity stepper that can also be typed into, for large orders. */
export function Qty({ value, onChange, min = 0, max, label, disabled }: { value: number; onChange: (n: number) => void; min?: number; max: number; label: string; disabled?: boolean }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const go = (n: number) => onChange(Math.max(min, Math.min(max, Number.isFinite(n) ? Math.floor(n) : min)));
  const b = "grid size-11 place-items-center transition hover:bg-ink/5 disabled:opacity-30";
  return (
    <div className="inline-flex items-center overflow-hidden rounded-full border border-ink/20 bg-card">
      <button type="button" className={b} onClick={() => go(value - 1)} disabled={disabled || value <= min} aria-label={`Fewer ${label}`}><Minus size={15} /></button>
      <input
        className="w-11 bg-transparent text-center text-[15px] font-semibold tabular-nums focus:outline-none"
        inputMode="numeric"
        value={text}
        disabled={disabled}
        aria-label={`Quantity of ${label}`}
        onChange={(e) => setText(e.target.value.replace(/\D/g, "").slice(0, 4))}
        onBlur={() => { go(Number(text || min)); setText(String(Math.max(min, Math.min(max, Number(text || min))))); }}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); (e.target as HTMLInputElement).blur(); } }}
        onFocus={(e) => e.target.select()}
      />
      <button type="button" className={b} onClick={() => go(value + 1)} disabled={disabled || value >= max} aria-label={`More ${label}`}><Plus size={15} /></button>
    </div>
  );
}
