import Link from "next/link";
import { ArrowRight, Clock, MapPin, Snowflake } from "lucide-react";
import type { DeliveryPricing } from "@/lib/delivery-fee";

type Props = { pricing: DeliveryPricing; openTime: string; closeTime: string; acceptingOrders: boolean };

/** "10:00" -> "10 am", "22:30" -> "10:30 pm" */
function clock(t: string) {
  const [h, m] = t.split(":").map(Number);
  if (Number.isNaN(h)) return t;
  const ap = h >= 12 ? "pm" : "am";
  const h12 = h % 12 || 12;
  return m ? `${h12}:${String(m).padStart(2, "0")} ${ap}` : `${h12} ${ap}`;
}

/** Home-page news block: the distance-based delivery update, read from Admin → Delivery so it never goes stale. */
export function DeliveryUpdate({ pricing, openTime, closeTime, acceptingOrders }: Props) {
  const { freeKm, perKm, storeName, gstPercent, freeAbove } = pricing;
  const area = storeName.split(",")[0];
  // Ruler: free stretch takes up the first half, the rest shows the per-km part.
  const marks = Array.from({ length: Math.max(1, freeKm) * 2 + 1 }, (_, i) => i);

  return (
    <section className="pb-20 pt-10 md:pb-28 md:pt-14" aria-labelledby="update-title">
      <div className="container-x">
        <div className="relative overflow-hidden rounded-[32px] border border-ink/10 bg-surface p-6 shadow-[0_30px_60px_-40px_rgba(36,18,61,0.5)] sm:p-10 lg:p-14">
          <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
            <div>
              <p className="eyebrow inline-flex items-center gap-2 !text-toffee">
                <span className="rounded-full bg-leaf px-2 py-0.5 text-[10px] tracking-[0.12em] text-white">New</span> Delivery update
              </p>
              <h2 id="update-title" className="mt-4 font-serif text-[clamp(2rem,3.6vw,3rem)] leading-[1.04] tracking-[-0.02em]">
                Free delivery within {freeKm} km of our kitchen.
              </h2>
              <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-ink/70">
                If you live close to {area}, your tub comes to you at no charge. Further out, it&apos;s a flat ₹{perKm} for every extra km
                {gstPercent > 0 ? <>, plus {gstPercent}% GST on the delivery fee</> : null}. You&apos;ll see the exact amount at checkout before you pay.
              </p>
              {freeAbove > 0 && (
                <p className="hand mt-3 text-[20px] text-toffee">and orders over ₹{freeAbove} ride free from anywhere we deliver</p>
              )}

              <ul className="mt-8 grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                <li className="flex gap-3 border-t border-ink/12 pt-4">
                  <MapPin size={17} className="mt-0.5 shrink-0 text-toffee" />
                  <span className="text-[13.5px] leading-snug text-ink/75">Distance measured from {area} to your pin</span>
                </li>
                <li className="flex gap-3 border-t border-ink/12 pt-4">
                  <Clock size={17} className="mt-0.5 shrink-0 text-toffee" />
                  <span className="text-[13.5px] leading-snug text-ink/75">
                    {acceptingOrders ? <>Delivering {clock(openTime)} to {clock(closeTime)}, every day</> : <>Orders are paused for now</>}
                  </span>
                </li>
                <li className="flex gap-3 border-t border-ink/12 pt-4">
                  <Snowflake size={17} className="mt-0.5 shrink-0 text-toffee" />
                  <span className="text-[13.5px] leading-snug text-ink/75">Packed in cold-chain boxes, door to door</span>
                </li>
              </ul>

              <Link href="/products" className="mt-9 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-[14px] font-semibold text-butter transition hover:bg-black">
                Start an order <ArrowRight size={15} />
              </Link>
            </div>

            {/* A hand-drawn style ruler: the free stretch, then the paid km. */}
            <figure className="rotate-[1deg] rounded-2xl border border-ink/10 bg-card p-6 sm:p-8" aria-label={`Free up to ${freeKm} km, then ₹${perKm} per km`}>
              <p className="hand text-[22px] text-ink/70">how far is your door?</p>
              <div className="mt-8">
                <div className="flex h-3 overflow-hidden rounded-full">
                  <span className="w-1/2 bg-leaf" />
                  <span className="w-1/2 bg-[repeating-linear-gradient(90deg,var(--color-gold)_0_14px,var(--color-gold-light)_14px_28px)]" />
                </div>
                <div className="relative mt-1 flex justify-between" aria-hidden>
                  {marks.map((i) => (
                    <span key={i} className={i % Math.max(1, freeKm) === 0 ? "h-3 w-px bg-ink/50" : "h-1.5 w-px bg-ink/25"} />
                  ))}
                </div>
                <div className="mt-2 flex justify-between text-[12px] font-semibold text-ink/55" aria-hidden>
                  <span>0 km</span>
                  <span>{freeKm} km</span>
                  <span>{freeKm * 2} km</span>
                </div>
              </div>
              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-mint/70 p-4">
                  <p className="font-serif text-[30px] leading-none text-leaf">₹0</p>
                  <p className="mt-2 text-[12.5px] text-ink/70">up to {freeKm} km</p>
                </div>
                <div className="rounded-xl bg-paper-deep p-4">
                  <p className="font-serif text-[30px] leading-none text-ink">₹{perKm}<span className="text-[15px] text-ink/60">/km</span></p>
                  <p className="mt-2 text-[12.5px] text-ink/70">after that{gstPercent > 0 ? ` + ${gstPercent}% GST` : ""}</p>
                </div>
              </div>
              <p className="hand mt-6 text-[18px] text-toffee">e.g. {freeKm + 3} km away = ₹{perKm * 3} delivery{gstPercent > 0 ? " + GST" : ""}</p>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
