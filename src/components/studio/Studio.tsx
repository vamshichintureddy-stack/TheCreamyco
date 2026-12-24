import clsx from "clsx";
import { BOX_4L, TUB_1L, cupPhoto, type Pack } from "@/lib/cup-photos";

const S = "/images/scenes/";

/** The cup photo, cleaned and sized so every flavour stands on exactly the same spot. */
export function studioCup(p: { slug?: string; name?: string; images?: string[] }): string | null {
  const own = p.images?.[0];
  if (own && !own.startsWith("/images/cups/")) return null; // a photo uploaded in the admin is shown as it is
  const f = cupPhoto(p)?.split("/").pop();
  return f ? `/images/cups-studio/${f}` : null;
}

export function StudioCup({ src, alt, eager }: { src: string; alt: string; eager?: boolean }) {
  return (
    <span className="st-cup">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img data-fly src={src} alt={alt} loading={eager ? "eager" : "lazy"} />
      <span aria-hidden className="st-shade" style={{ maskImage: `url(${src})`, WebkitMaskImage: `url(${src})` }} />
    </span>
  );
}

/** A pack photographed in the dark studio: the flavour's own cup, the 1 litre tub or the 4 litre carton. */
export function StudioTile({ p, pack = "cup", photo, alt = "", cover, className, eager }: {
  p?: { slug?: string; name?: string; images?: string[] };
  pack?: Pack;
  /** a photo uploaded in the admin for this pack */
  photo?: string;
  alt?: string;
  /** fill the parent box */
  cover?: boolean;
  className?: string;
  eager?: boolean;
}) {
  const cup = p && pack === "cup" && !photo ? studioCup(p) : null;
  const own = photo ?? (pack === "cup" && !cup ? p?.images?.[0] : undefined);
  const bg = cup ? "dq" : pack === "bulk" ? "bq" : "tq";
  const load = eager ? "eager" : "lazy";
  return (
    <span className={clsx("st-tile", cover && "is-cover", className)}>
      <span className="st-tile-in">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {!own && <img data-fly={cup ? undefined : pack === "bulk" ? BOX_4L : TUB_1L} src={`${S}${bg}.webp`} alt={cup ? "" : alt} loading={load} className="st-bg" />}
        {cup && <span className="st-tile-cup"><StudioCup src={cup} alt={alt} eager={eager} /></span>}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {own && <img data-fly src={own} alt={alt} loading={load} className="st-bg" />}
      </span>
    </span>
  );
}

export function Smoke({ front }: { front?: boolean }) {
  return <span aria-hidden className={clsx("st-smoke", front && "st-smoke-front")} />;
}

/** Opening of every inner page: the studio, one clear heading, and the pack or a photo beside it. */
export function StudioHero({ title, intro, children, pack, aside }: { title: React.ReactNode; intro?: React.ReactNode; children?: React.ReactNode; pack?: "tub" | "carton"; aside?: React.ReactNode }) {
  const k = pack === "tub" ? "t" : "b";
  const alt = pack === "tub" ? "THE CREAMY CO 1 litre family tub" : "THE CREAMY CO 4 litre carton";
  return (
    <section className={clsx("st-open", pack ? "has-pack" : aside ? "has-aside" : "no-pack")}>
      <div className="st-open-pic">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${S}${pack ? `${k}d` : "ed"}.webp`} alt={pack ? alt : ""} fetchPriority="high" />
        <Smoke />
      </div>
      <div className="container-x st-open-in">
        <div>
          <h1>{title}</h1>
          {intro && <p className="st-open-text">{intro}</p>}
          {children && <div className="st-open-actions">{children}</div>}
        </div>
        {aside}
      </div>
      {pack && (
        <div className="st-open-phone">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${S}${k}q.webp`} alt={alt} loading="lazy" />
        </div>
      )}
    </section>
  );
}
