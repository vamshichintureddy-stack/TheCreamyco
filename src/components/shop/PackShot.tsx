import clsx from "clsx";
import { BOX_4L, TUB_1L } from "@/lib/cup-photos";

/**
 * The shared 1 L tub or 4 L box. Every flavour ships in the same pack, so the flavour name is
 * shown beside the photo (card title, line item), not on it.
 */
export function PackShot({
  pack,
  name,
  className,
  imgClassName,
}: {
  pack: "family" | "bulk";
  name: string;
  slug?: string;
  accent?: string;
  className?: string;
  imgClassName?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={pack === "bulk" ? BOX_4L : TUB_1L}
      alt={`${name} ice cream, ${pack === "bulk" ? "4 litre bulk box" : "1 litre family tub"}`}
      loading="lazy"
      className={clsx("block object-contain object-center drop-shadow-[0_18px_22px_rgba(42,30,23,0.28)]", className, imgClassName)}
    />
  );
}
