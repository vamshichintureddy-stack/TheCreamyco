"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, type DeliveryInfo } from "@/lib/store";
import { AlertCircle, CheckCircle2, Clock, Loader2, LocateFixed, MapPin, Phone } from "lucide-react";
import clsx from "clsx";
import { inr } from "@/lib/site";

type Res = DeliveryInfo;
type TierInfo = { range: string; time: string };

const DEFAULT_TIERS: TierInfo[] = [
  { range: "1 – 30 km", time: "30 mins" },
  { range: "30 – 80 km", time: "1 hour" },
  { range: "80 – 150 km", time: "1 hr 40 mins" },
  { range: "More than 150 km", time: "2:00 hours+" },
];

/**
 * "Deliver to" check, food-app style: once we know the area it collapses to one line with a
 * Change link. Otherwise a PIN code box, or one tap to use the phone's location.
 */
export function PincodeCheck({ compact = false, onResult }: { compact?: boolean; onResult?: (pin: string, r: Res) => void }) {
  const saved = useLocation();
  const [loading, setLoading] = useState<"" | "pin" | "gps">("");
  const [err, setErr] = useState("");
  const [res, setRes] = useState<Res | null>(saved.result);
  const [editing, setEditing] = useState(!saved.result);
  const [pin, setPin] = useState(saved.pincode || "");
  const [tiers, setTiers] = useState<TierInfo[]>(DEFAULT_TIERS);
  const onResultRef = useRef(onResult);
  onResultRef.current = onResult;

  useEffect(() => {
    if (saved.result) {
      setRes(saved.result);
      onResultRef.current?.(saved.pincode || "", saved.result);
    }
  }, [saved.result, saved.pincode]);

  useEffect(() => {
    if (compact) return;
    fetch("/api/delivery/check")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.tiers && setTiers(d.tiers))
      .catch(() => {});
  }, [compact]);

  const done = (p: string, r: Res) => {
    setRes(r);
    setEditing(!r.serviceable);
    onResultRef.current?.(p, r);
  };

  async function checkPin(e: React.FormEvent) {
    e.preventDefault();
    const p = pin.replace(/\D/g, "");
    if (!/^[1-9]\d{5}$/.test(p)) return setErr("Enter a 6-digit PIN code.");
    setErr("");
    setLoading("pin");
    try {
      const r = await fetch("/api/delivery/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pincode: p }) });
      const j: Res = await r.json();
      if (!r.ok) throw new Error();
      saved.set(p, j);
      done(p, j);
    } catch {
      setErr("Couldn't check that PIN right now. Please try again.");
    } finally {
      setLoading("");
    }
  }

  const verifyCoords = useCallback(
    async (lat: number, lng: number, accuracy?: number) => {
      setErr("");
      setLoading("gps");
      try {
        const resp = await fetch("/api/delivery/locate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lat, lng }) });
        const j = await resp.json();
        const delivery: Res = j?.delivery ?? { serviceable: false, reason: "invalid", message: "Could not verify delivery for this location right now." };
        saved.setTracked(lat, lng, delivery, accuracy);
        if (j?.pincode) setPin(j.pincode);
        done(j?.pincode || "", delivery);
      } catch {
        setErr("Couldn't verify delivery right now. Please try again.");
      } finally {
        setLoading("");
      }
    },
    [saved] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const useMyLocation = useCallback(() => {
    if (!navigator.geolocation) return setErr("Your browser can't share location. Enter your PIN code instead.");
    setErr("");
    setLoading("gps");
    navigator.geolocation.getCurrentPosition(
      (p) => verifyCoords(Number(p.coords.latitude.toFixed(6)), Number(p.coords.longitude.toFixed(6)), Math.round(p.coords.accuracy || 0)),
      (e) => {
        setLoading("");
        setErr(e.code === 1 ? "Location access was blocked. Enter your PIN code instead." : "Couldn't find your location. Enter your PIN code instead.");
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }
    );
  }, [verifyCoords]);

  // If the visitor already allowed location before, check quietly once.
  useEffect(() => {
    if (saved.result || saved.lat || !navigator.permissions?.query) return;
    let active = true;
    navigator.permissions.query({ name: "geolocation" }).then((s) => active && s.state === "granted" && useMyLocation()).catch(() => {});
    return () => { active = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const area = res?.serviceable ? res.location?.area || res.zone?.name : res?.detected?.place;
  const shownPin = res?.serviceable ? res.location?.pincode || saved.pincode : saved.pincode;

  return (
    <div className={clsx(!compact && "rounded-2xl border border-ink/10 bg-surface p-4 sm:p-5")}>
      {/* collapsed: where we deliver */}
      {res && !editing ? (
        <div className="flex items-center gap-3">
          <span className={clsx("grid size-10 shrink-0 place-items-center rounded-full", res.serviceable ? "bg-leaf/10 text-leaf" : "bg-berry/10 text-berry")}>
            {res.serviceable ? <MapPin size={18} /> : <AlertCircle size={18} />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-ink/45">{res.serviceable ? "Delivering to" : "Can't deliver to"}</p>
            <p className="truncate text-[14.5px] font-semibold">{[area, shownPin].filter(Boolean).join(" · ") || "your location"}</p>
            {res.serviceable && (
              <p className="flex flex-wrap items-center gap-x-2 text-[12.5px] text-ink/55">
                <span className="inline-flex items-center gap-1"><Clock size={12} /> {res.zone?.etaLabel || res.location?.etaLabel}</span>
                <span aria-hidden>·</span>
                <span>{res.fee ? `${inr(res.fee)} delivery${res.pricing?.gstPercent ? ` + ${res.pricing.gstPercent}% GST` : ""}${res.freeAbove ? `, free above ${inr(res.freeAbove)}` : ""}` : "Free delivery"}</span>
              </p>
            )}
          </div>
          <button type="button" onClick={() => setEditing(true)} className="shrink-0 rounded-full px-3 py-1.5 text-[13px] font-bold text-toffee transition hover:bg-toffee/10">
            Change
          </button>
        </div>
      ) : (
        <div>
          {!compact && <p className="mb-2 text-[13.5px] font-semibold">Check delivery to your area</p>}
          <form onSubmit={checkPin} className="flex gap-2">
            <div className="relative flex-1">
              <MapPin size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" />
              <input
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                inputMode="numeric"
                autoComplete="postal-code"
                placeholder="Enter PIN code"
                aria-label="Delivery PIN code"
                className="field !rounded-full !py-2.5 !pl-10 text-[14px]"
              />
            </div>
            <button className="shrink-0 rounded-full bg-ink px-5 text-[13.5px] font-semibold text-butter transition hover:bg-black disabled:opacity-60" disabled={!!loading}>
              {loading === "pin" ? <Loader2 size={15} className="animate-spin" /> : "Check"}
            </button>
          </form>
          <div className="mt-2 flex items-center justify-between gap-3">
            <button type="button" onClick={useMyLocation} disabled={!!loading} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-toffee disabled:opacity-60">
              {loading === "gps" ? <Loader2 size={14} className="animate-spin" /> : <LocateFixed size={14} />} Use my current location
            </button>
            {res && <button type="button" onClick={() => setEditing(false)} className="text-[12.5px] font-semibold text-ink/50 hover:text-ink">Cancel</button>}
          </div>
          {res && !res.serviceable && (
            <div className="mt-3 rounded-xl bg-berry/[0.07] px-3.5 py-3 text-[13px] text-berry" role="status">
              <p className="font-semibold">We don't deliver {area ? `to ${area}` : "here"} yet.</p>
              {res.message && <p className="mt-0.5 text-berry/85">{res.message}</p>}
              {res.contacts && (
                <p className="mt-1.5 flex flex-wrap gap-3 font-semibold">
                  {res.contacts.map((c) => (
                    <a key={c} href={`tel:+91${c}`} className="inline-flex items-center gap-1 hover:underline"><Phone size={12} /> {c}</a>
                  ))}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {err && <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-berry" role="alert"><AlertCircle size={13} /> {err}</p>}
      {res?.serviceable && res.location?.outsideHours && res.location.hoursNote && !editing && (
        <p className="mt-2 text-[12px] leading-snug text-ink/50">{res.location.hoursNote}</p>
      )}

      {!compact && (
        <div className="mt-4 border-t border-ink/8 pt-3 text-[12px] text-ink/55">
          <p className="flex items-start gap-1.5">
            <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-toffee" />
            <span>Delivered frozen from our Bahadurpally hub · {tiers.map((t) => `${t.range}: ${t.time}`).join(" · ")}</span>
          </p>
        </div>
      )}
    </div>
  );
}

export const LocationCheck = PincodeCheck;
