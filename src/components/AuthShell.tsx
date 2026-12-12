import Link from "next/link";
import { Check } from "lucide-react";
import clsx from "clsx";
import { Logo } from "./Logo";
import { SITE } from "@/lib/site";

const PERKS = ["Track every order live", "Save your delivery addresses", "Reorder favourites in one tap", "Download your invoices"];
const wonk = { fontVariationSettings: '"SOFT" 100, "WONK" 1' } as const;

/**
 * Two-panel shell for sign in, sign up and password pages: a violet brand panel with the real
 * packs on the left (desktop), and the form on warm paper on the right.
 */
export function AuthShell({
  title,
  sub,
  children,
  admin = false,
  mode,
}: {
  title: string;
  sub?: string;
  children: React.ReactNode;
  admin?: boolean;
  /** Shows the Sign in / Create account switch above the form. */
  mode?: "login" | "register";
}) {
  return (
    <section className="grid min-h-[100svh] bg-butter lg:grid-cols-[1.05fr_1fr]">
      {/* ---------- brand panel ---------- */}
      <div className="tone-fixed relative isolate hidden overflow-hidden bg-violet-deep p-12 text-[#fbf7ef] lg:sticky lg:top-0 lg:flex lg:h-[100svh] lg:flex-col lg:justify-between xl:p-16">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(90%_70%_at_30%_0%,#4a1585_0%,var(--color-violet)_45%,var(--color-violet-deep)_100%)]" />
        <div aria-hidden className="absolute -right-32 top-1/3 -z-10 size-[460px] rounded-full bg-gold/15 blur-[120px]" />
        <div aria-hidden className="absolute inset-0 -z-10 opacity-[0.18] [background-image:radial-gradient(rgba(216,185,138,0.55)_1px,transparent_1.2px)] [background-size:26px_26px] [mask-image:radial-gradient(80%_70%_at_50%_50%,transparent_40%,#000_100%)]" />

        <div className="pt-16">{admin ? <Logo light /> : null}</div>

        <div>
          <p className="inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.32em] text-gold">
            <span aria-hidden className="h-px w-8 bg-gold/60" /> {admin ? "Admin portal" : "Welcome to THE CREAMY CO"}
          </p>
          <h2 className="mt-5 max-w-lg font-serif text-[clamp(2.4rem,3.6vw,3.6rem)] font-[420] leading-[1.04] tracking-[-0.025em]">
            {admin ? (
              <>Manage THE CREAMY CO</>
            ) : (
              <>
                A little more joy <em className="font-[380] text-gold" style={wonk}>in every scoop.</em>
              </>
            )}
          </h2>
          {admin ? (
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-[#fbf7ef]/65">Orders, flavours, live inventory, delivery zones and customer enquiries.</p>
          ) : (
            <ul className="mt-8 grid max-w-md gap-3.5">
              {PERKS.map((p) => (
                <li key={p} className="flex items-center gap-3 text-[15px] text-[#fbf7ef]/80">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full border border-gold/50 text-gold">
                    <Check size={13} strokeWidth={2.6} />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* the real packs */}
        <div className="relative mt-10 flex items-end justify-center gap-2 border-t border-gold/20 pt-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/cups/kala-jamun.webp" alt="" className="w-[22%] -rotate-6 drop-shadow-[0_24px_30px_rgba(0,0,0,0.45)]" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/packs/tub-1l.webp" alt="" className="z-10 w-[34%] drop-shadow-[0_28px_34px_rgba(0,0,0,0.5)]" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/packs/box-4l.webp" alt="" className="w-[30%] rotate-3 drop-shadow-[0_24px_30px_rgba(0,0,0,0.45)]" />
          <span aria-hidden className="absolute inset-x-[18%] bottom-0 h-6 rounded-[50%] bg-black/30 blur-xl" />
        </div>
      </div>

      {/* ---------- form panel ---------- */}
      <div className="paper flex items-center justify-center px-5 pb-16 pt-28 sm:px-8 lg:pt-24">
        <div className="w-full max-w-[460px]">
          {/* compact brand strip for mobile */}
          {!admin && (
            <div className="mb-6 flex items-end justify-center gap-1 lg:hidden" aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/cups/vanilla.webp" alt="" className="w-16 -rotate-6 drop-shadow-lg" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/packs/tub-1l.webp" alt="" className="w-24 drop-shadow-lg" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/packs/box-4l.webp" alt="" className="w-20 rotate-3 drop-shadow-lg" />
            </div>
          )}

          <div className="rounded-[28px] border border-ink/10 bg-surface p-7 shadow-[0_2px_4px_rgba(36,18,61,0.04),0_40px_80px_-40px_rgba(36,18,61,0.45)] sm:p-10">
            {mode && (
              <div className="mb-8 grid grid-cols-2 rounded-full border border-ink/10 bg-butter p-1 text-[13.5px] font-semibold" role="tablist" aria-label="Account">
                {(["login", "register"] as const).map((m) => (
                  <Link
                    key={m}
                    href={m === "login" ? "/login" : "/register"}
                    role="tab"
                    aria-selected={mode === m}
                    className={clsx(
                      "rounded-full py-2.5 text-center transition",
                      mode === m ? "bg-ink text-butter shadow-[0_8px_18px_-10px_rgba(36,18,61,0.7)]" : "text-ink/55 hover:text-ink"
                    )}
                  >
                    {m === "login" ? "Sign in" : "Create account"}
                  </Link>
                ))}
              </div>
            )}
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-toffee">{admin ? "Staff only" : "THE CREAMY CO"}</p>
            <h1 className="mt-2 font-serif text-[clamp(2rem,3.4vw,2.6rem)] font-[440] leading-[1.05] tracking-[-0.02em]">{title}</h1>
            {sub && <p className="mt-2 text-[15px] leading-relaxed text-ink/60">{sub}</p>}
            <div className="mt-8">{children}</div>
          </div>

          {!admin && (
            <p className="mt-6 text-center text-[13px] text-ink/50">
              Need help? Call{" "}
              <a href={`tel:+91${SITE.phone}`} className="font-semibold text-ink/70 hover:text-ink">
                +91 {SITE.phone}
              </a>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
