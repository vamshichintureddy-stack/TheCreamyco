import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { h1, h2 } from "@/components/craft";
import { getEvents } from "@/lib/queries";
import { Equipment, ProcessFlow } from "@/components/manufacturing/Equipment";
import { StudioTile } from "@/components/studio/Studio";
import { Film } from "@/components/manufacturing/Film";

export const metadata: Metadata = {
  title: "Ice Cream Manufacturer in Hyderabad",
  description: "How THE CREAMY CO makes its ice cream in Hyderabad: pasteurization, homogenization, ageing, flavour addition and continuous freezing, then packing and cold storage.",
  alternates: { canonical: "/manufacturing" },
};
export const revalidate = 120;

const STAGES = [
  {
    id: "ingredients",
    t: "Ingredients",
    d: "It starts with the dairy. Organic cream at 35–40%, a recipe built on 100% pure milk, then real fruit pulp or whole dry fruits depending on the flavour.",
  },
  {
    id: "process",
    t: "Preparation",
    d: "The base is mixed to the recipe and pasteurised, one batch at a time, so every batch starts from the same place.",
  },
  {
    id: "facility",
    t: "Churning",
    d: "The mix is aged, then churned and frozen in our own facility in Hyderabad. Slow churning keeps it dense and smooth rather than light and airy.",
  },
  {
    id: "quality",
    t: "Quality checks",
    d: "Before anything is released, the batch is tasted and checked for flavour, texture and consistency. Clean handling and safe food practice run through every stage.",
  },
  {
    id: "packaging",
    t: "Packaging",
    d: "Filled and sealed into 100 ml cups, 1 litre family packs and 4 litre bulk boxes, then hardened so it travels well.",
  },
  {
    id: "hygiene",
    t: "Cold storage",
    d: "Held frozen until it's dispatched, then carried cold to homes, events and shops across Hyderabad and Telangana.",
  },
];

export default async function Manufacturing() {
  const media = await getEvents({ category: "Manufacturing" }, 24);
  const photos = media.flatMap((e) => (e.images ?? []).map((src) => ({ src, name: e.name, note: e.description })));
  const videos = media.filter((e) => e.video);

  return (
    <div className="bg-butter text-ink">
      {/* ---------- the film room ---------- */}
      <section id="process" className="fr pb-20 pt-28 md:pb-28 md:pt-36">
        <div className="fr-floor" aria-hidden />
        <div className="container-x">
          <div className="mx-auto mb-10 grid max-w-[1120px] gap-5 md:mb-14 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16">
            <h1 className={h1}>How we make our ice cream</h1>
            <p className="max-w-lg text-[17px] leading-relaxed text-ink/75">Milk and cream go in at one end. Frozen, sealed cups, tubs and 4 litre cartons come out at the other. Tap any stage under the film to jump to it.</p>
          </div>
          <Film />
        </div>
      </section>

      {/* ---------- real photos and videos, added in Admin > Gallery with the category "Manufacturing" ---------- */}
      {photos.length + videos.length > 0 && (
        <section className="pb-20 md:pb-28">
          <div className="container-x">
            <h2 className={h2}>Inside our facility</h2>
            {videos.length > 0 && (
              <div className={`mt-10 grid gap-5 ${videos.length > 1 ? "md:grid-cols-2" : ""}`}>
                {videos.map((v) => (
                  <figure key={v._id}>
                    <video src={v.video} poster={v.images?.[0]} controls muted playsInline preload="metadata" className="max-h-[80vh] w-full rounded-xl bg-black" />
                    <figcaption className="mt-3 text-[15px] font-semibold">{v.name}</figcaption>
                  </figure>
                ))}
              </div>
            )}
            {photos.length > 0 && (
              <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {photos.map((x) => (
                  <li key={x.src}>
                    <figure>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={x.src} alt={x.name} loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover" />
                      <figcaption className="mt-3 text-[15px]"><b>{x.name}</b>{x.note && <span className="block text-ink/65">{x.note}</span>}</figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* ---------- equipment + flow ---------- */}
      <Equipment />
      <ProcessFlow />

      {/* ---------- the line ---------- */}
      <section id="line" className="scroll-mt-24 py-20 md:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className={`${h2}`}>Six stages, from cream to carton</h2>
          </div>

          <ol className="relative">
            <span aria-hidden className="absolute bottom-6 left-[1.35rem] top-6 w-px border-l border-toffee/40 sm:left-[1.6rem]" />
            {STAGES.map((s, i) => (
              <Reveal as="li" key={s.id} delay={0.04} className="relative grid grid-cols-[2.75rem_1fr] gap-5 pb-12 last:pb-0 sm:grid-cols-[3.25rem_1fr] sm:gap-7">
                <span id={s.id} className="scroll-mt-28 relative z-10 grid size-11 place-items-center rounded-full border border-ink/40 bg-butter text-[17px] font-semibold sm:size-[3.25rem] sm:text-[20px]">
                  {i + 1}
                </span>
                <div className="pt-1.5">
                  <h3 className="font-serif text-[clamp(1.6rem,2.6vw,2.2rem)] font-medium leading-tight tracking-[-0.02em]">{s.t}</h3>
                  <p className="mt-2 max-w-xl text-[15.5px] leading-relaxed text-ink/70">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- what comes off the line ---------- */}
      <section className="bg-violet-deep py-20 text-ink md:py-28">
        <div className="container-x">
          <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
            <div>
              <h2 className={`${h2} text-ink`}>
                One recipe, three sizes
              </h2>
            </div>
            <p className="max-w-md text-[16px] leading-relaxed text-ink/70 lg:justify-self-end">
              Every flavour is packed in all three, so a single cup at home tastes exactly like a scoop from a 4 litre box at a wedding.
            </p>
          </div>

          <ul className="mt-12 grid gap-6 sm:grid-cols-3 sm:gap-5">
            {([["cup", "100 ml cup", "For one"], ["family", "1 litre family tub", "For the freezer at home"], ["bulk", "4 litre carton", "For parties, cafés and counters"]] as const).map(([k, t, d]) => (
              <li key={k}>
                <StudioTile p={{ slug: "chocolate" }} pack={k} alt={t} />
                <h3 className="mt-4 text-[22px] leading-tight">{t}</h3>
                <p className="mt-1 text-[15.5px] text-ink/70">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- close ---------- */}
      <section className="py-20 md:py-28">
        <div className="container-x">
          <div className="relative grid overflow-hidden rounded-xl bg-paper-deep lg:grid-cols-[1.2fr_0.8fr]">
            <div className="p-8 sm:p-12 lg:p-14">
              <h2 className={h2}>Want our ice cream in your freezer, your counter or your shop?</h2>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/products" className="pill-dark !px-6 !py-3.5 !text-[14px]">
                  Order for home <ArrowRight size={15} />
                </Link>
                <Link href="/wholesale#enquiry" className="inline-flex items-center gap-2 rounded-lg border border-ink/25 px-6 py-3.5 text-[14px] font-semibold transition hover:border-ink">
                  Discuss bulk supply <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
            <div className="relative hidden min-h-[380px] overflow-hidden lg:block">
              <StudioTile cover pack="bulk" alt="A finished 4 litre carton" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
