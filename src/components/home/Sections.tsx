import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Play, Star } from "lucide-react";
import type { ProductDTO } from "@/lib/types";
import type { EventDTO, ReviewDTO } from "@/lib/queries";
import type { Range } from "@/lib/ranges";
import type { PublicSettings } from "@/lib/settings";
import { waDistributor, waWholesale } from "@/lib/wa";
import { WaButton } from "../WhatsApp";
import { ProductCard } from "../shop/ProductCard";
import { ReviewCard } from "../reviews/ReviewCard";
import { h2 } from "../craft";
import { Smoke, StudioTile } from "../studio/Studio";
import { FlavourGrid } from "./FlavourGrid";
import { ScrollWords } from "./ScrollWords";

export const more = "inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold underline decoration-current/25 underline-offset-[7px] transition hover:decoration-current";
const pad = "py-20 md:py-28";

function Head({ title, text, href, link }: { title: string; text?: string; href?: string; link?: string }) {
  return (
    <div className="mb-10 flex flex-col gap-4 md:mb-14 md:flex-row md:items-end md:justify-between md:gap-10">
      <div className="max-w-2xl">
        <h2 className={h2}>{title}</h2>
        {text && <p className="mt-4 text-[16.5px] leading-relaxed text-ink/70">{text}</p>}
      </div>
      {href && <Link href={href} className={`${more} shrink-0`}>{link} <ArrowRight size={16} /></Link>}
    </div>
  );
}

/* 2. Shop by flavour */
export function ShopByFlavour({ products, ranges }: { products: ProductDTO[]; ranges: Range[] }) {
  return (
    <section className={`bg-butter ${pad}`}>
      <div className="container-x">
        <Head title={`All ${products.length} flavours`} text="Each one comes in a 100 ml cup, a 1 litre tub and a 4 litre carton." href="/products" link="See tubs and cartons" />
        <FlavourGrid products={products} ranges={ranges.map((r) => ({ slug: r.slug, name: r.name }))} />
      </div>
    </section>
  );
}

/* 3. Best sellers */
export function BestSellers({ products }: { products: ProductDTO[] }) {
  const sold = products.filter((p) => (p.soldCount ?? 0) > 0).sort((a, b) => (b.soldCount ?? 0) - (a.soldCount ?? 0));
  // Until there are enough sales to rank, the rest are the ones marked "Featured" in the admin.
  const list = [...sold, ...products.filter((p) => !sold.includes(p)).sort((a, b) => Number(!!b.featured) - Number(!!a.featured))].slice(0, 4);
  return (
    <section className={`bg-paper-deep ${pad}`}>
      <div className="container-x">
        <Head title={sold.length ? "Best sellers" : "Good places to start"} text={sold.length ? "What our customers order most." : "Four flavours to try first."} href="/products?sort=popular" link="Shop everything" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{list.map((p, i) => <ProductCard key={p._id} p={p} index={i} preferredCategory="cups" />)}</div>
      </div>
    </section>
  );
}

/* 5. Why choose us */
const WHY = [
  ["Cream comes first", "35–40% organic cream and a recipe based on 100% pure milk."],
  ["Real fruit, whole nuts", "Fruit pulp, cashews, raisins, almonds and pistachios. Never essence."],
  ["We make it ourselves", "Every batch is made and tasted by us before it leaves."],
  ["Frozen to your door", "Cold-chain delivery across Hyderabad and Telangana."],
];
export function WhyUs() {
  return (
    <section className={`bg-butter ${pad}`}>
      <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <StudioTile p={{ slug: "chocolate" }} alt="Chocolate ice cream cup" />
        <div>
          <h2 className={h2}>Why choose THE CREAMY CO?</h2>
          <dl className="mt-8 divide-y divide-ink/12 border-y border-ink/12 md:mt-12">
            {WHY.map(([t, d]) => <div key={t} className="py-6"><dt className="text-[22px] font-medium tracking-[-0.03em]">{t}</dt><dd className="mt-1.5 text-[16px] leading-relaxed text-ink/70">{d}</dd></div>)}
          </dl>
        </div>
      </div>
    </section>
  );
}

/* 6. Manufacturing process */
const PROCESS = [
  ["Pasteurise", "The mix is heat-treated so every batch is safe."],
  ["Homogenise", "Pressure makes the cream fine and smooth."],
  ["Age", "The cold mix rests before freezing."],
  ["Flavour", "Fruit, nuts and flavours go in, measured the same each time."],
  ["Freeze", "Frozen while churning, so it turns dense and smooth."],
  ["Check and pack", "Tasted, then sealed in cups, tubs and 4 litre cartons."],
];
export function Process() {
  return (
    <section className="fr py-20 md:py-28">
      <div className="fr-floor" aria-hidden />
      <div className="container-x">
        <div className="grid items-end gap-6 md:grid-cols-[1fr_auto]">
          <h2 className={`${h2} max-w-3xl`}>How we make it, from milk to cup</h2>
          <Link href="/manufacturing" className={more}>Watch the film <ArrowRight size={16} /></Link>
        </div>
        <div className="mt-10 grid gap-10 md:mt-14 lg:grid-cols-[1.35fr_1fr] lg:items-center lg:gap-16">
          <Link href="/manufacturing" aria-label="Watch the manufacturing film" className="group relative block aspect-video overflow-hidden rounded-xl">
            <Image src="/images/manufacturing/film-poster.webp" alt="Ice cream being filled into a 4 litre pack" fill sizes="(min-width:1024px) 56vw, 92vw" className="object-cover transition-transform duration-1000 group-hover:scale-[1.04]" />
            <span className="fr-tag">Illustration</span>
            <span aria-hidden className="absolute inset-0 m-auto grid size-[76px] place-items-center rounded-full bg-cta text-oncta transition-transform duration-300 group-hover:scale-110"><Play size={26} fill="currentColor" strokeWidth={0} className="ml-1" /></span>
          </Link>
          <ol className="divide-y divide-ink/12">
            {PROCESS.map(([t, d], i) => <li key={t} className="grid grid-cols-[2rem_1fr] py-4"><span className="pt-0.5 text-[15px] font-semibold text-gold">{i + 1}</span><div><h3 className="text-[19px] leading-tight">{t}</h3><p className="mt-1 text-[15px] leading-relaxed text-ink/70">{d}</p></div></li>)}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* 7. Become a distributor */
export function DistributorBand() {
  return (
    <section className={`bg-paper-deep ${pad}`}>
      <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className={h2}>Become a distributor in your area</h2>
          <p className="mt-5 max-w-lg text-[16.5px] leading-relaxed text-ink/70">Fill in one short form. We review it, call you, and open your own login with your own prices once you&apos;re approved.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/become-a-distributor" className="btn-primary !px-7 !py-4">Apply to be a distributor</Link>
            <WaButton text={waDistributor()} className="btn-ghost !px-7 !py-4">Ask on WhatsApp</WaButton>
          </div>
          <p className="mt-5 text-[14.5px] text-ink/65">Own a shop? <Link href="/retailer-registration" className="font-semibold text-ink underline underline-offset-4">Register as a retailer</Link></p>
        </div>
        <ol className="divide-y divide-ink/10 rounded-xl bg-surface px-6 sm:px-9">
          {[["Apply online", "You get an application number straight away."], ["We review it", "If we need anything more, we'll ask you."], ["Your account opens", "Sign in to see your own prices for 4 litre cartons."], ["Order in bulk", "Mix flavours in one order, and repeat it any time."]].map(([t, d], i) => (
            <li key={t} className="grid grid-cols-[2.5rem_1fr] items-start gap-4 py-7"><span className="text-[26px] font-medium leading-none text-gold">{i + 1}</span><div><h3 className="text-[21px] font-medium">{t}</h3><p className="mt-1 text-[15px] text-ink/65">{d}</p></div></li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* 8. Restaurants and cafés */
export function Restaurants() {
  return (
    <section className="st-open has-pack">
      <div className="st-open-pic">
        <Image src="/images/scenes/bd.webp" alt="4 litre ice cream carton for restaurants and cafés" fill sizes="100vw" className="object-cover" />
        <Smoke />
      </div>
      <div className="container-x st-open-in">
        <div>
          <h2 className={h2}>Ice cream supply for restaurants and cafés</h2>
          <p className="st-open-text">4 litre cartons that fit a scooping counter or a dessert menu, supplied frozen. Order one flavour or many, and set up a regular supply with us.</p>
          <div className="st-open-actions">
            <Link href="/wholesale?type=bulk#enquiry" className="btn-primary">Talk to us about supply</Link>
            <WaButton text={waWholesale()} className="btn-ghost">WhatsApp</WaButton>
          </div>
        </div>
      </div>
      <div className="st-open-phone">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/scenes/bq.webp" alt="4 litre ice cream carton for restaurants and cafés" loading="lazy" />
      </div>
    </section>
  );
}

/* 9. Reviews: approved, verified purchases first, then any comments the team has published. */
export function Reviews({ reviews, comments }: { reviews: ReviewDTO[]; comments: { _id: string; name: string; context?: string; quote: string }[] }) {
  const extra = comments.slice(0, Math.max(0, 6 - reviews.length));
  return (
    <section id="reviews" className={`bg-butter ${pad}`}>
      <div className="container-x">
        <Head title="What our customers say" />
        {reviews.length + extra.length ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r) => <ReviewCard key={r._id} r={r} />)}
            {extra.map((t) => (
              <figure key={t._id} className="flex h-full flex-col rounded-xl border border-ink/10 bg-surface p-6 sm:p-7">
                <blockquote className="text-[16px] leading-relaxed text-ink/80">{t.quote}</blockquote>
                <figcaption className="mt-auto pt-5 text-[14px]"><b>{t.name}</b>{t.context && <span className="block text-ink/60">{t.context}</span>}</figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-6 border-y border-ink/12 py-10 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="flex gap-1 text-toffee/45" aria-hidden>{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={20} />)}</p>
              <p className="mt-3 max-w-lg text-[17px] leading-relaxed text-ink/75">Yours could be the first review. After your order is delivered, open it and tell us how it was. Only people who ordered can write one.</p>
            </div>
            <Link href="/products" className="btn-ghost shrink-0">Order now</Link>
          </div>
        )}
      </div>
    </section>
  );
}

/* 10. Brand story */
export function Story() {
  return (
    <section className="st-band py-24 md:py-36">
      <Smoke />
      <div className="container-x grid gap-10 lg:grid-cols-[1.4fr_0.6fr] lg:items-end lg:gap-20">
        <div>
          <h2 className="text-[18px] !font-semibold !tracking-normal text-ink/80">Our story</h2>
          <ScrollWords className="mt-5 text-[clamp(1.9rem,4.2vw,4rem)] font-medium leading-[1.08] tracking-[-0.045em]" text="From a single cup at your door to bulk supply for a shop or a wedding, the aim is the same: ice cream that makes the moment a little better." />
        </div>
        <div>
          <p className="hand text-[28px] text-gold">Vamshi Reddy</p>
          <p className="mt-1 text-[15px] font-medium text-ink/80">Founder, THE CREAMY CO</p>
          <Link href="/about" className={`${more} mt-5`}>Read our story <ArrowRight size={16} /></Link>
        </div>
      </div>
    </section>
  );
}

/* 11. Gallery: photos and videos from the business, added in Admin > Gallery. */
export function HomeGallery({ events }: { events: EventDTO[] }) {
  const photos = events.flatMap((e) => (e.images ?? []).slice(0, 2).map((src) => ({ src, alt: e.name, video: false }))).slice(0, 4);
  const clips = [
    { src: "/videos/wedding-reception.jpg", alt: "A couple enjoying our ice cream at their wedding reception", video: true },
    { src: "/videos/little-guest.jpg", alt: "A little guest enjoying our ice cream at a family function", video: true },
  ];
  const packs = [
    { src: "tub", alt: "1 litre family tub", video: false },
    { src: "mango", alt: "100 ml mango cup", video: false },
  ];
  const list = [...clips, ...photos, ...packs].slice(0, 4);
  return (
    <section className={`bg-butter ${pad}`}>
      <div className="container-x">
        <Head title="From our events and our freezer" href="/gallery" link="Open the gallery" />
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {list.map((x) => {
            const pack = !x.src.includes("/");
            return (
              <li key={x.src}>
                <Link href={x.video ? "/gallery#videos" : pack ? "/products" : "/gallery"} className="group relative block aspect-[3/4] overflow-hidden rounded-md">
                  {pack ? (
                    <StudioTile cover p={x.src === "tub" ? undefined : { slug: x.src }} pack={x.src === "tub" ? "family" : "cup"} alt={x.alt} />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={x.src} alt={x.alt} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  )}
                  {x.video && <span className="absolute bottom-3 left-3 rounded-md bg-deep/75 px-3 py-1.5 text-[13px] font-semibold backdrop-blur">Watch video</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* 12. Contact */
const clock = (t: string) => { const [h, m] = t.split(":").map(Number); return Number.isNaN(h) ? t : `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h >= 12 ? "pm" : "am"}`; };
export function ContactBand({ s }: { s: PublicSettings }) {
  const c = s.company, d = s.delivery, p = d.pricing;
  return (
    <section className={`bg-paper-deep ${pad}`}>
      <div className="container-x grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div>
          <h2 className={h2}>Talk to us</h2>
          <p className="mt-5 max-w-md text-[16.5px] leading-relaxed text-ink/70">Orders, wholesale, events or a simple question. Call, message or write to us.</p>
          <Link href="/contact#enquiry" className="btn-primary mt-8 !px-7 !py-4">Send an enquiry</Link>
        </div>
        <dl className="grid gap-4 text-[15.5px] sm:grid-cols-2">
          <div className="rounded-xl bg-card p-6"><dt className="font-semibold text-toffee">Phone</dt><dd className="mt-2 space-y-1">{[c.phone, c.phone2].filter(Boolean).map((n) => <a key={n} href={`tel:+91${n}`} className="block py-1 font-serif text-[21px] hover:underline hover:underline-offset-4">+91 {n}</a>)}</dd></div>
          <div className="rounded-xl bg-card p-6"><dt className="font-semibold text-toffee">Email</dt><dd className="mt-2"><a href={`mailto:${c.email}`} className="break-all py-1 font-serif text-[21px] hover:underline hover:underline-offset-4">{c.email}</a></dd></div>
          <div className="rounded-xl bg-card p-6"><dt className="font-semibold text-toffee">Address</dt><dd className="mt-2 leading-relaxed text-ink/75">{c.address}<a href={c.companyMap} target="_blank" rel="noopener noreferrer" className="mt-1 flex min-h-11 items-center font-semibold text-ink underline underline-offset-4">Open in Maps</a></dd></div>
          <div className="rounded-xl bg-card p-6"><dt className="font-semibold text-toffee">Delivery</dt><dd className="mt-2 leading-relaxed text-ink/75">{d.acceptingOrders && !d.paused ? <>Every day, {clock(d.openTime)} to {clock(d.closeTime)}.</> : <>Orders are paused for now.</>}{p.enabled && <> Free within {p.freeKm} km of {p.storeName.split(",")[0]}, then ₹{p.perKm} for each extra km{p.gstPercent > 0 && <> plus {p.gstPercent}% GST</>}.</>}</dd></div>
        </dl>
      </div>
    </section>
  );
}
