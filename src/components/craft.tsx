import clsx from "clsx";

/** Small hand-made pieces shared by the editorial pages (server-safe, no hooks). */

export function Tape({ className = "" }: { className?: string }) {
  return <span aria-hidden className={clsx("absolute h-7 w-24 bg-[#e9dcc0]/85 shadow-[0_1px_2px_rgba(42,30,23,0.15)]", className)} />;
}

/** The soft, wonky Fraunces italic used for emphasis in headlines. */
export function Wonk({ children, className = "text-toffee" }: { children: React.ReactNode; className?: string }) {
  return (
    <em className={clsx("font-[360]", className)} style={{ fontVariationSettings: '"SOFT" 100, "WONK" 1' }}>
      {children}
    </em>
  );
}

/** A curly hand-drawn arrow. Points down-left by default. */
export function Squiggle({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 80 40" className={clsx("h-8 w-16", flip && "-scale-x-100", className)} aria-hidden>
      <path d="M70 4 C60 22 40 30 12 30 M12 30 l10 -9 M12 30 l12 6" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export const polaroid =
  "relative bg-surface p-3 shadow-[0_1px_2px_rgba(42,30,23,0.12),0_24px_50px_-22px_rgba(42,30,23,0.42)]";

export const lined = {
  backgroundImage:
    "repeating-linear-gradient(to bottom, transparent 0, transparent 35px, rgba(138,90,59,0.10) 35px, rgba(138,90,59,0.10) 36px)",
};

export const h1 = "text-[clamp(2.6rem,5.8vw,5.2rem)] font-[430] leading-[0.98] tracking-[-0.035em]";
export const h2 = "text-[clamp(2rem,3.8vw,3.25rem)] font-[440] leading-[1.06] tracking-[-0.025em]";
