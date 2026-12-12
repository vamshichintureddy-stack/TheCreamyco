import Image from "next/image";
import { Reveal } from "@/components/Reveal";
import { h2 } from "@/components/craft";

/** The five machines of the mix-and-freeze line, in production order. Photos are the real equipment, background removed. */
export const MACHINES = [
  {
    id: "pasteurizer",
    step: "01",
    name: "Pasteurizer tank",
    stage: "Pasteurization",
    src: "/images/manufacturing/pasteurizer-tank.png",
    d: "The prepared ice cream mix undergoes controlled heat treatment to meet the required food safety and processing standards.",
    purpose: "Food safety. Every batch starts from a mix that has been heat-treated under control.",
  },
  {
    id: "homogenizer",
    step: "02",
    name: "Homogenizer",
    stage: "Homogenization",
    src: "/images/manufacturing/homogenizer.png",
    d: "The mix is processed under controlled pressure to reduce fat globule size and improve texture, consistency and creaminess.",
    purpose: "Smoothness. Smaller fat globules give a creamier, more even texture.",
  },
  {
    id: "ageing",
    step: "03",
    name: "Ageing tank",
    stage: "Ageing",
    src: "/images/manufacturing/ageing-tank.png",
    d: "The cooled mix is held under refrigerated conditions to allow stabilizer hydration and fat crystallization before freezing.",
    purpose: "Body. A rested mix freezes with better structure and melts more slowly.",
  },
  {
    id: "flavour",
    step: "04",
    name: "Flavour tank",
    stage: "Flavour addition",
    src: "/images/manufacturing/flavour-tank.png",
    d: "Approved flavours and suitable preparations are incorporated using controlled dosing and hygienic handling procedures.",
    purpose: "Consistency. The same flavour, in the same amount, batch after batch.",
  },
  {
    id: "freezer",
    step: "05",
    name: "Continuous freezer",
    stage: "Continuous freezing",
    src: "/images/manufacturing/continuous-freezer.png",
    d: "The aged mix is continuously frozen while air is incorporated to develop the desired ice cream texture and overrun.",
    purpose: "Texture. Freezing and air are balanced so the ice cream scoops dense and smooth.",
  },
] as const;

export function Equipment() {
  return (
    <section id="equipment" className="scroll-mt-24 bg-surface py-20 md:py-28">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
          <div>
            <p className="eyebrow !text-toffee">Manufacturing equipment</p>
            <h2 className={`mt-4 ${h2}`}>Five machines, in the order the mix meets them.</h2>
          </div>
          <p className="max-w-md text-[15.5px] leading-relaxed text-ink/65 lg:justify-self-end">
            These are the machines that take our mix from pasteurization to freezing. Filling, hardening and cold storage
            follow after them.
          </p>
        </div>

        <ol className="mt-16 space-y-16 md:mt-20 md:space-y-24">
          {MACHINES.map((m, i) => {
            const flip = i % 2 === 1;
            return (
              <li key={m.id} id={m.id} className="scroll-mt-28">
                <div className="grid items-center gap-8 md:grid-cols-2 md:gap-14 lg:gap-20">
                  <Reveal className={flip ? "md:order-2" : undefined}>
                    <figure className="group relative overflow-hidden rounded-[28px] border border-ink/[0.06] bg-[radial-gradient(75%_65%_at_50%_42%,#ffffff_0%,#f6f1e8_62%,#ece3d4_100%)] shadow-[0_30px_60px_-40px_rgba(36,18,61,0.45)]">
                      <span aria-hidden className="absolute inset-x-[16%] bottom-[9%] h-[5%] rounded-[50%] bg-[#24123d]/10 blur-xl" />
                      <div className="relative aspect-[5/4.4] p-[7%]">
                        <div className="relative size-full transition-transform duration-700 ease-[var(--ease-silk)] group-hover:-translate-y-1.5 group-hover:scale-[1.015] motion-reduce:transform-none">
                          <Image
                            src={m.src}
                            alt={`${m.name} used at THE CREAMY CO`}
                            fill
                            sizes="(min-width: 768px) 46vw, 92vw"
                            className="object-contain object-bottom"
                          />
                        </div>
                      </div>
                      <figcaption className="absolute left-5 top-5 rounded-full bg-card/85 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-ink/70 backdrop-blur">
                        Step {m.step}
                      </figcaption>
                    </figure>
                  </Reveal>

                  <Reveal delay={0.08} className={flip ? "md:order-1" : undefined}>
                    <p className="font-serif text-[clamp(3.2rem,6vw,5rem)] font-[350] leading-none tracking-[-0.04em] text-toffee/35">{m.step}</p>
                    <p className="mt-3 text-[12px] font-bold uppercase tracking-[0.22em] text-toffee">Step {m.step} · {m.stage}</p>
                    <h3 className="mt-2 font-serif text-[clamp(1.9rem,3.2vw,2.7rem)] font-[440] leading-[1.05] tracking-[-0.02em]">{m.name}</h3>
                    <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-ink/72">{m.d}</p>
                    <div className="mt-6 max-w-lg border-l-2 border-gold pl-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-ink/50">Purpose in production</p>
                      <p className="mt-1 text-[15px] leading-relaxed text-ink/80">{m.purpose}</p>
                    </div>
                  </Reveal>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export function ProcessFlow() {
  return (
    <section className="tone-fixed bg-ink py-20 text-butter md:py-24">
      <div className="container-x">
        <div className="max-w-2xl">
          <p className="eyebrow !text-gold">Process flow</p>
          <h2 className={`mt-4 ${h2} text-butter`}>From mix to frozen, step by step.</h2>
        </div>
        <ol className="relative mt-14 grid gap-0 lg:grid-cols-5 lg:gap-4">
          {/* connecting line: vertical on mobile, horizontal on desktop */}
          <span aria-hidden className="absolute bottom-7 left-[1.45rem] top-7 w-px bg-gold/35 lg:hidden" />
          <span aria-hidden className="absolute left-[10%] right-[10%] top-[1.45rem] hidden h-px bg-gold/35 lg:block" />
          {MACHINES.map((m, i) => (
            <Reveal as="li" key={m.id} delay={i * 0.07} className="relative grid grid-cols-[3rem_1fr] items-start gap-5 pb-9 last:pb-0 lg:grid-cols-1 lg:justify-items-center lg:gap-4 lg:pb-0 lg:text-center">
              <a href={`#${m.id}`} className="relative z-10 grid size-12 place-items-center rounded-full border border-gold/60 bg-[#2f1650] font-serif text-[17px] font-semibold text-gold transition hover:bg-gold hover:text-ink">
                {m.step}
              </a>
              <div className="pt-2.5 lg:pt-0">
                <p className="text-[13px] font-bold uppercase tracking-[0.2em] text-butter">{m.stage}</p>
                <p className="mt-1 text-[13.5px] text-butter/60">{m.name}</p>
              </div>
              {i < MACHINES.length - 1 && (
                <span aria-hidden className="absolute -right-3 top-[1.1rem] hidden text-gold/70 lg:block">→</span>
              )}
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
