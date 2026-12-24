import Link from "next/link";
import { Check } from "lucide-react";
import clsx from "clsx";
import { Logo } from "./Logo";
import { SITE } from "@/lib/site";

const TRADE_PERKS = ["See the wholesale prices set for you", "Order several flavours in one go", "Repeat a past order in one tap", "Download your GST invoices"];
const PERKS = ["Track every order live", "Save your delivery addresses", "Reorder favourites in one tap", "Download your invoices"];

/**
 * Two-panel shell for sign in, sign up and password pages: the pack in the studio on the
 * left (desktop), and the form on the right.
 */
export function AuthShell({
  title,
  sub,
  children,
  admin = false,
  trade = false,
  mode,
}: {
  title: string;
  sub?: string;
  children: React.ReactNode;
  admin?: boolean;
  trade?: boolean;
  /** Shows the Sign in / Create account switch above the form. */
  mode?: "login" | "register";
}) {
  return (
    <section className="grid min-h-[100svh] bg-butter lg:grid-cols-[1.05fr_1fr]">
      {/* ---------- brand panel ---------- */}
      <div className="relative isolate hidden overflow-hidden bg-deep text-ink lg:sticky lg:top-0 lg:block lg:h-[100svh]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/images/scenes/${admin || trade ? "bd" : "td"}.webp`} alt="" className={clsx("absolute inset-0 -z-10 size-full object-cover", admin || trade ? "object-[82%_100%]" : "object-[74%_100%]")} />
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-1/2 bg-gradient-to-b from-deep/70 to-transparent" />
        <div className="px-12 pt-28 xl:px-16">
          {admin && <div className="mb-8"><Logo /></div>}
          <h2 className="max-w-xl text-[clamp(2.2rem,3.4vw,3.4rem)] leading-[1.04] tracking-[-0.045em]">{admin ? "Manage THE CREAMY CO" : trade ? "Your prices, your orders" : "Your ice cream, one tap away"}</h2>
          {admin ? (
            <p className="mt-4 max-w-sm text-[15.5px] leading-relaxed text-ink/75">Orders, flavours, live inventory, delivery zones and customer enquiries.</p>
          ) : (
            <ul className="mt-6 grid max-w-xl grid-cols-2 gap-x-6 gap-y-2.5">
              {(trade ? TRADE_PERKS : PERKS).map((p) => <li key={p} className="flex items-start gap-2.5 text-[15px] leading-snug text-ink/85"><Check size={16} strokeWidth={2.4} className="mt-0.5 shrink-0 text-gold" />{p}</li>)}
            </ul>
          )}
        </div>
      </div>

      {/* ---------- form panel ---------- */}
      <div className="paper flex items-center justify-center px-5 pb-16 pt-28 sm:px-8 lg:pt-24">
        <div className="w-full max-w-[460px]">
          <div className="rounded-xl border border-ink/10 bg-surface p-7 shadow-[0_2px_4px_rgba(0,0,0,0.04),0_40px_80px_-40px_rgba(0,0,0,0.45)] sm:p-10">
            {mode && (
              <div className="mb-8 grid grid-cols-2 rounded-lg border border-ink/10 bg-butter p-1 text-[13.5px] font-semibold" role="tablist" aria-label="Account">
                {(["login", "register"] as const).map((m) => (
                  <Link
                    key={m}
                    href={m === "login" ? "/login" : "/register"}
                    role="tab"
                    aria-selected={mode === m}
                    className={clsx(
                      "rounded-md py-2.5 text-center transition",
                      mode === m ? "bg-ink text-butter shadow-[0_8px_18px_-10px_rgba(0,0,0,0.7)]" : "text-ink/55 hover:text-ink"
                    )}
                  >
                    {m === "login" ? "Sign in" : "Create account"}
                  </Link>
                ))}
              </div>
            )}
            {admin && <p className="text-[14px] font-semibold text-ink/65">Staff only</p>}
            <h1 className="mt-2 font-serif text-[clamp(2rem,3.4vw,2.6rem)] font-medium leading-[1.05] tracking-[-0.02em]">{title}</h1>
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
