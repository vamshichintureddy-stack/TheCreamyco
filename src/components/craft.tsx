/** Small typographic pieces shared by the pages. */

/** Kept so older pages read the same; headlines are one colour and one style. */
export function Wonk({ children }: { children: React.ReactNode; className?: string }) {
  return <>{children}</>;
}

export const h1 = "text-[clamp(2.6rem,4.9vw,5.2rem)] leading-[1.02] tracking-[-0.045em] text-balance";
export const h2 = "text-[clamp(2.1rem,4vw,3.9rem)] leading-[1.04] tracking-[-0.045em] text-balance";
