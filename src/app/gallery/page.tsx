import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { GalleryGrid } from "@/components/GalleryGrid";
import { Reveal } from "@/components/Reveal";
import { Tape, Wonk, polaroid, h1, h2 } from "@/components/craft";
import { getEvents } from "@/lib/queries";
import { CUPS } from "@/lib/cup-photos";
import { flavourTheme } from "@/lib/flavour-theme";

const TILTS = ["-rotate-[1.4deg]", "rotate-[1deg]", "-rotate-[0.6deg]", "rotate-[1.6deg]", "rotate-[0.4deg]", "-rotate-[1.8deg]"];
const title = (s: string) => s.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
const PHOTOS = [
  { src: "/images/hero-creamy.jpg", alt: "Vanilla, pistachio and chocolate scoops in a waffle cone", cap: "vanilla, pista, chocolate", ratio: "aspect-[4/5]" },
  { src: "/images/collections-showcase.jpg", alt: "Cups and tubs with gold lids beside vanilla pods, cocoa nibs and fruit", cap: "the whole range", ratio: "aspect-[4/3]" },
  { src: "/images/craft-scoops.jpg", alt: "A bowl of swirled mango and strawberry ice cream", cap: "mango swirl", ratio: "aspect-square" },
];

const VIDEOS = [
  { src: "/videos/wedding-reception.mp4", poster: "/videos/wedding-reception.jpg", alt: "The bride and groom enjoying THE CREAMY CO cups at their reception", cap: "the couple's first cup" },
  { src: "/videos/little-guest.mp4", poster: "/videos/little-guest.jpg", alt: "A little guest being fed a THE CREAMY CO cup at a family function", cap: "our littlest guest" },
];

export const metadata: Metadata = {
  title: "Gallery",
  description: "Photographs and videos from THE CREAMY CO events, products and manufacturing.",
  alternates: { canonical: "/gallery" },
};
export const revalidate = 60;

export default async function Gallery() {
  const events = await getEvents();
  const served = events.filter((e) => e.showInServed);

  return (
    <div className="bg-butter text-ink">
      {/* ---------- pinboard opening ---------- */}
      <section className="paper relative overflow-hidden pb-16 pt-32 md:pb-24 md:pt-40">
        <div className="container-x grid items-center gap-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
          <div>
            <p className="eyebrow !text-toffee">Gallery</p>
            <h1 className={`mt-5 ${h1}`}>
              Pinned up from parties, packs <Wonk>and the kitchen.</Wonk>
            </h1>
            <p className="mt-8 max-w-lg text-[17px] leading-relaxed text-ink/75">
              Real photographs and videos from the events we&apos;ve served, the things we make, and the place we make them.
            </p>
            <a href="#wall" className="mt-9 inline-flex items-center gap-2 text-[14px] font-semibold underline decoration-ink/25 underline-offset-[6px] hover:decoration-ink">
              Go to the wall <ArrowRight size={15} />
            </a>
          </div>

          {/* collage */}
          <div className="relative mx-auto h-[420px] w-full max-w-[600px] sm:h-[500px]">
            <Reveal className="absolute left-0 top-6 w-[58%]">
              <figure className={`${polaroid} -rotate-[4deg] pb-11`}>
                <Tape className="-top-3 left-6 -rotate-12" />
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image src="/images/hero-creamy.jpg" alt="Vanilla, pistachio and chocolate scoops in a waffle cone" fill priority sizes="340px" className="object-cover" />
                </div>
                <figcaption className="hand absolute bottom-2.5 left-4 text-[22px] text-ink/70">the triple</figcaption>
              </figure>
            </Reveal>
            <Reveal delay={0.08} className="absolute right-0 top-0 w-[52%]">
              <figure className={`${polaroid} rotate-[3deg] pb-11`}>
                <Tape className="-top-3 right-8 rotate-6" />
                <div className="relative aspect-square overflow-hidden">
                  <Image src="/images/craft-scoops.jpg" alt="A bowl of mango and strawberry ice cream" fill sizes="300px" className="object-cover" />
                </div>
                <figcaption className="hand absolute bottom-2.5 left-4 text-[22px] text-ink/70">mango swirl</figcaption>
              </figure>
            </Reveal>
            <Reveal delay={0.16} className="absolute bottom-0 right-[6%] w-[56%]">
              <figure className={`${polaroid} -rotate-[1.5deg] pb-11`}>
                <Tape className="-top-3 left-1/2 -translate-x-1/2 rotate-2" />
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image src="/images/collections-showcase.jpg" alt="Cups and tubs with gold lids" fill sizes="320px" className="object-cover" />
                </div>
                <figcaption className="hand absolute bottom-2.5 left-4 text-[22px] text-ink/70">the whole range</figcaption>
              </figure>
            </Reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/cups/strawberry.webp" alt="" className="absolute -bottom-4 -left-4 w-[18%] -rotate-[10deg] drop-shadow-xl" />
          </div>
        </div>
      </section>

      {/* ---------- on video ---------- */}
      <section id="videos" className="scroll-mt-24 pt-20 md:pt-24">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className={h2}>On video.</h2>
            <p className="hand -rotate-2 text-[26px] leading-none text-toffee">straight from the events we served</p>
          </div>
          <div className="mx-auto mt-12 grid max-w-[720px] grid-cols-2 gap-5 sm:gap-10">
            {VIDEOS.map((v, i) => (
              <Reveal key={v.src} delay={i * 0.08} className={`relative bg-surface p-2.5 pb-11 shadow-[0_1px_2px_rgba(42,30,23,0.12),0_20px_40px_-22px_rgba(42,30,23,0.45)] sm:p-3 sm:pb-12 ${i ? "rotate-[1.2deg]" : "-rotate-[1.2deg]"}`}>
                <span aria-hidden className="absolute -top-3 left-1/2 z-10 h-6 w-16 -translate-x-1/2 rotate-[-3deg] bg-[#e9dcc0]/85 shadow-[0_1px_2px_rgba(42,30,23,0.15)]" />
                <video
                  src={v.src}
                  poster={v.poster}
                  aria-label={v.alt}
                  className="aspect-[9/16] w-full bg-ink object-cover"
                  controls
                  muted
                  loop
                  playsInline
                  preload="none"
                />
                <p className="hand absolute bottom-2.5 left-3 right-3 truncate text-[20px] leading-none text-ink/75 sm:text-[22px]">{v.cap}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- the wall ---------- */}
      <section id="wall" className="scroll-mt-24 py-20 md:py-24">
        <div className="container-x">
          {events.length ? (
            <GalleryGrid events={events} />
          ) : (
            <>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 className={h2}>From our kitchen.</h2>
                <p className="hand -rotate-2 text-[26px] leading-none text-toffee">event photos join these once our team uploads them</p>
              </div>
              <div className="mt-14 columns-2 gap-5 sm:gap-8 lg:columns-4">
                {[...PHOTOS.map((p) => ({ kind: "photo" as const, ...p })), ...CUPS.map((c) => ({ kind: "cup" as const, src: `/images/cups/${c}.webp`, alt: `${title(c)} ice cream cup`, cap: title(c).toLowerCase(), slug: c, ratio: "" }))]
                  .map((x, i) => (
                    <Reveal key={x.src} delay={(i % 4) * 0.04} className={`relative mb-8 break-inside-avoid bg-surface p-2.5 pb-11 shadow-[0_1px_2px_rgba(42,30,23,0.12),0_20px_40px_-22px_rgba(42,30,23,0.45)] sm:p-3 sm:pb-12 ${TILTS[i % TILTS.length]}`}>
                      <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-16 -translate-x-1/2 rotate-[-3deg] bg-[#e9dcc0]/85 shadow-[0_1px_2px_rgba(42,30,23,0.15)]" />
                      {x.kind === "photo" ? (
                        <div className={`relative overflow-hidden ${x.ratio}`}>
                          <Image src={x.src} alt={x.alt} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" />
                        </div>
                      ) : (
                        <div className="grid aspect-[4/5] place-items-center" style={{ background: flavourTheme(x.slug).bg }}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={x.src} alt={x.alt} loading="lazy" className="h-[82%] w-auto object-contain drop-shadow-lg" />
                        </div>
                      )}
                      <p className="hand absolute bottom-2.5 left-3 right-3 truncate text-[20px] leading-none text-ink/75 sm:text-[22px]">{x.cap}</p>
                    </Reveal>
                  ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* ---------- where we've served ---------- */}
      <section id="served" className="bg-paper-deep py-20 md:py-28">
        <div className="container-x">
          <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
            <div>
              <p className="eyebrow !text-toffee">Where we&apos;ve served</p>
              <h2 className={`mt-4 ${h2}`}>Venues &amp; events.</h2>
            </div>
            <p className="max-w-md text-[16px] leading-relaxed text-ink/65 lg:justify-self-end">
              Planning something similar?{" "}
              <Link href="/catering#enquiry" className="font-semibold text-ink underline decoration-ink/25 underline-offset-4 hover:decoration-ink">
                Tell us about your event.
              </Link>
            </p>
          </div>

          {served.length ? (
            <ul className="mt-12">
              {served.map((e, i) => (
                <Reveal as="li" key={e._id} delay={(i % 4) * 0.04} className="border-t border-ink/15 last:border-b">
                  <div className="grid items-center gap-4 py-6 md:grid-cols-[7rem_1.2fr_1fr_auto] md:gap-8">
                    {e.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={e.images[0]} alt={e.venue || e.name} loading="lazy" className="aspect-[4/3] w-28 rotate-[-2deg] bg-surface object-cover p-1 shadow-md" />
                    ) : (
                      <span className="hidden md:block" />
                    )}
                    <div>
                      <p className="font-serif text-[clamp(1.4rem,2.4vw,2rem)] font-[440] leading-tight tracking-[-0.015em]">{e.venue || e.name}</p>
                      {e.location && (
                        <p className="mt-1 flex items-center gap-1 text-[14px] text-ink/60">
                          <MapPin size={13} /> {e.location}
                        </p>
                      )}
                    </div>
                    <p className="text-[14.5px] leading-relaxed text-ink/65">
                      {e.name}
                      {e.description && <span className="block">{e.description}</span>}
                    </p>
                    {e.date && (
                      <p className="hand text-[24px] leading-none text-toffee">
                        {new Date(e.date).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                      </p>
                    )}
                  </div>
                </Reveal>
              ))}
            </ul>
          ) : (
            <p className="mt-10 max-w-lg text-[15px] leading-relaxed text-ink/60">
              The venues and events we&apos;ve served will be listed here once our team publishes them.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
