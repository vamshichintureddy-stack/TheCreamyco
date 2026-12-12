import clsx from "clsx";
import { packPhoto, packOf } from "@/lib/cup-photos";
import { flavourTheme } from "@/lib/flavour-theme";
import { ScoopArt } from "../ScoopArt";

/**
 * A line-item picture for the cart, checkout, order and invoice.
 * A 4 L pack shows the bulk box, everything else the cup; both sit on the flavour's own colour.
 */
export function ItemThumb({
  slug,
  name,
  variantLabel,
  accent,
  image,
  className,
}: {
  slug?: string;
  name: string;
  variantLabel?: string;
  accent?: string;
  image?: string;
  className?: string;
}) {
  const src = packPhoto({ slug, name }, variantLabel) || (image && /\.(png|webp)(\?|$)/i.test(image) ? image : undefined);
  const pack = packOf(variantLabel);
  return (
    <span
      className={clsx("relative grid shrink-0 place-items-center overflow-hidden rounded-2xl", className ?? "size-20")}
      style={{ background: flavourTheme(slug ?? name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), accent).bg }}
    >
      <span aria-hidden className="absolute inset-[14%] rounded-[48%_52%_46%_54%/55%_50%_50%_45%] bg-white/35" />
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          loading="lazy"
          className={clsx("relative object-contain drop-shadow-[0_6px_8px_rgba(42,30,23,0.22)]", pack === "cup" ? "h-[84%] w-[84%]" : "h-[72%] w-[86%]")}
        />
      ) : (
        <ScoopArt accent={accent} className="relative size-[80%]" />
      )}
    </span>
  );
}
