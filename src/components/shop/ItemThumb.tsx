import clsx from "clsx";
import { packOf } from "@/lib/cup-photos";
import { StudioTile } from "../studio/Studio";

/** A line-item picture for the cart, checkout and orders: the flavour's cup, the 1 L tub or the 4 L carton. */
export function ItemThumb({ slug, name, variantLabel, image, className }: { slug?: string; name: string; variantLabel?: string; accent?: string; image?: string; className?: string }) {
  return (
    <span className={clsx("relative block shrink-0 overflow-hidden rounded-md", className ?? "size-20")}>
      <StudioTile cover p={{ slug, name, images: image ? [image] : undefined }} pack={packOf(variantLabel)} />
    </span>
  );
}
