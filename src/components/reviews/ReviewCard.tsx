import type { ReviewDTO } from "@/lib/queries";
import { Stars } from "./Stars";

export function ReviewCard({ r, showProduct = true }: { r: ReviewDTO; showProduct?: boolean }) {
  return (
    <figure className="flex h-full flex-col rounded-xl border border-ink/10 bg-surface p-6 sm:p-7">
      <Stars n={r.rating} />
      <blockquote className="mt-4 whitespace-pre-line text-[16px] leading-relaxed text-ink/80">{r.text}</blockquote>
      {r.photos.length > 0 && (
        <div className="mt-4 flex gap-2">
          {r.photos.map((p) => (
            <a key={p} href={p} target="_blank" rel="noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p} alt={`Photo from ${r.name}`} loading="lazy" className="size-20 rounded-[8px] object-cover" />
            </a>
          ))}
        </div>
      )}
      <figcaption className="mt-auto pt-5 text-[14px]"><b>{r.name}</b><span className="block text-ink/60">Verified purchase{showProduct && r.productName ? `: ${r.productName}` : ""}</span></figcaption>
    </figure>
  );
}
