import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { GalleryGrid } from "@/components/GalleryGrid";
import { Reveal } from "@/components/Reveal";
import { h2 } from "@/components/craft";
import { getEvents } from "@/lib/queries";
import { StudioHero } from "@/components/studio/Studio";

const VIDEOS = [
  { src: "/videos/wedding-reception.mp4", poster: "/videos/wedding-reception.jpg", alt: "The bride and groom enjoying THE CREAMY CO cups at their reception", cap: "At a wedding reception" },
  { src: "/videos/little-guest.mp4", poster: "/videos/little-guest.jpg", alt: "A little guest being fed a THE CREAMY CO cup at a family function", cap: "At a family function" },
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
      <StudioHero
        title="From our events and our kitchen"
        intro="Real photos and videos from the events we've served and the ice cream we make."
        aside={
          <div className="grid grid-cols-2 gap-4">
            {VIDEOS.map((v) => <a key={v.src} href="#videos" className="relative block aspect-[3/4] overflow-hidden rounded-xl"><Image src={v.poster} alt={v.alt} fill priority sizes="300px" className="object-cover" /></a>)}
          </div>
        }
      >
        <a href="#wall" className="btn-primary">See the photos</a>
      </StudioHero>

      {/* ---------- on video ---------- */}
      <section id="videos" className="scroll-mt-24 pt-20 md:pt-24">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className={h2}>Videos</h2>
          </div>
          <div className="mx-auto mt-12 grid max-w-[720px] grid-cols-2 gap-5 sm:gap-10">
            {VIDEOS.map((v, i) => (
              <Reveal key={v.src} delay={i * 0.08} className="relative overflow-hidden rounded-xl bg-surface pb-11">
                <video
                  src={v.src}
                  poster={v.poster}
                  aria-label={v.alt}
                  className="aspect-[9/16] w-full bg-black object-cover"
                  controls
                  muted
                  loop
                  playsInline
                  preload="none"
                />
                <p className="absolute bottom-3 left-3 right-3 truncate text-[14px] font-semibold text-ink/75">{v.cap}</p>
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
              </div>
              <p className="mt-10 max-w-lg text-[15px] leading-relaxed text-ink/60">
                Photos from the events we&apos;ve served will appear here once our team uploads them.
              </p>
            </>
          )}
        </div>
      </section>

      {/* ---------- where we've served ---------- */}
      <section id="served" className="bg-paper-deep py-20 md:py-28">
        <div className="container-x">
          <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
            <div>
              <h2 className={h2}>Where we&apos;ve served</h2>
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
                      <img src={e.images[0]} alt={e.venue || e.name} loading="lazy" className="aspect-[4/3] w-28 bg-surface object-cover p-1 shadow-md" />
                    ) : (
                      <span className="hidden md:block" />
                    )}
                    <div>
                      <p className="font-serif text-[clamp(1.4rem,2.4vw,2rem)] font-medium leading-tight tracking-[-0.015em]">{e.venue || e.name}</p>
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
                      <p className="text-[15px] font-semibold text-toffee">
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
