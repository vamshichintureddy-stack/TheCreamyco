"use client";
import type { ProductDTO, Variant } from "@/lib/types";
import { useCart, useToast } from "@/lib/store";
import { cupPhoto } from "@/lib/cup-photos";

export const SIZES = [
  { key: "cup", short: "100 ml", re: /100\s*ml|cup/i },
  { key: "family", short: "1 L", re: /1\s*l(itre)?\b|family/i },
  { key: "bulk", short: "4 L", re: /4\s*l(itre)?|bulk/i },
] as const;
export type SizeKey = (typeof SIZES)[number]["key"];

export function pickVariant(p: ProductDTO, size: SizeKey = "cup"): Variant | undefined {
  const active = p.variants.filter((v) => v.active !== false);
  const re = SIZES.find((s) => s.key === size)!.re;
  return active.find((v) => re.test(`${v.size ?? ""} ${v.label}`)) ?? active[0];
}

/** Adds a flavour straight to the cart and opens the drawer. */
export function useQuickAdd() {
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);
  const toast = useToast((s) => s.push);
  return (p: ProductDTO, size: SizeKey = "cup") => {
    const v = pickVariant(p, size);
    if (!v || v.stock <= 0) {
      toast(`${p.name} is out of stock right now`, "warn");
      return;
    }
    const warn = add({
      productId: p._id,
      sku: v.sku,
      qty: 1,
      name: p.name,
      variantLabel: `${v.label}${v.size ? ` (${v.size})` : ""}`,
      price: v.price,
      image: p.images?.[0],
      accent: p.accent,
      slug: p.slug,
      maxStock: v.stock,
    });
    toast(warn ?? `${p.name} (${v.size || v.label}) added to cart`, warn ? "warn" : "ok");
    setOpen(true);
  };
}

/** Uploaded cut-out photos (transparent PNG/WebP) replace the illustrated cup. */
export const cutout = (p: ProductDTO) => {
  const src = p.images?.[0];
  return src && /\.(png|webp)(\?|$)/i.test(src) ? src : cupPhoto(p);
};
