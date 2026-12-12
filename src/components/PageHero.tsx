import { Reveal } from "./Reveal";

export function PageHero({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  intro?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="tone-fixed grain grain-light relative overflow-hidden bg-navy pb-20 pt-36 text-ivory md:pb-24 md:pt-44">
      <div className="pointer-events-none absolute -right-40 -top-40 size-[520px] rounded-full bg-gold/12 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-60 left-10 size-[420px] rounded-full bg-cocoa/25 blur-3xl" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
      <svg className="pointer-events-none absolute right-[6%] top-28 hidden w-64 opacity-20 lg:block" viewBox="0 0 200 200" fill="none" aria-hidden>
        <path d="M100 20c44 0 80 36 80 80s-36 80-80 80-64-28-64-64 28-56 56-56 44 20 44 44-16 36-36 36-28-12-28-28 10-20 20-20" stroke="#C9B68D" strokeWidth="1.2" />
      </svg>
      <div className="container-x relative">
        <Reveal>
          <p className="eyebrow-light flex items-center gap-3">
            <span className="gold-rule" />
            {eyebrow}
          </p>
        </Reveal>
        <Reveal delay={0.08}>
          <h1 className="display mt-5 max-w-4xl">{title}</h1>
        </Reveal>
        {intro && (
          <Reveal delay={0.16}>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ivory/70">{intro}</p>
          </Reveal>
        )}
        {children && (
          <Reveal delay={0.24}>
            <div className="mt-10">{children}</div>
          </Reveal>
        )}
      </div>
    </section>
  );
}

export function SectionHead({
  eyebrow,
  title,
  intro,
  light = false,
  center = false,
}: {
  eyebrow: string;
  title: React.ReactNode;
  intro?: string;
  light?: boolean;
  center?: boolean;
}) {
  return (
    <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <Reveal>
        <p className={clsxHead(light, center)}>
          {!center && <span className={light ? "gold-rule" : "h-px w-8 bg-cocoa/40"} />}
          {eyebrow}
        </p>
      </Reveal>
      <Reveal delay={0.06}>
        <h2 className={`h2 mt-3.5 ${light ? "text-ivory" : ""}`}>{title}</h2>
      </Reveal>
      {intro && (
        <Reveal delay={0.12}>
          <p className={`mt-4 ${light ? "text-lg leading-relaxed text-ivory/70" : "lede"}`}>{intro}</p>
        </Reveal>
      )}
    </div>
  );
}

function clsxHead(light: boolean, center: boolean) {
  return `${light ? "eyebrow-light" : "eyebrow"} inline-flex items-center gap-3 ${center ? "justify-center" : ""}`;
}

export function PlaceholderNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="inline-flex items-center gap-2 rounded-full border border-dashed border-cocoa/35 bg-ivory/90 px-4 py-2 text-xs text-cocoa shadow-sm">
      <span className="size-1.5 rounded-full bg-cocoa" /> {children}
    </p>
  );
}
