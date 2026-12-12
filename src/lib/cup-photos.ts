// Real 100 ml cup photos (background removed) in public/images/cups, matched by flavour name.
export const CUPS = [
  "vanilla", "butterscotch", "chocolate", "strawberry", "caramel-nuts", "honeymoon-delight", "raj-bhog",
  "kala-jamun", "seethapal", "mango", "pista", "black-currant", "tutti-frutti",
  "american-nuts", "chikku", "kaju-kismis", "tender-coconut",
] as const;

const norm = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const ALIASES: Record<string, string> = { pistachio: "pista", "blackcurrant": "black-currant", "tutty-fruity": "tutti-frutti", "tutti-fruity": "tutti-frutti", sitaphal: "seethapal", "custard-apple": "seethapal", sapota: "chikku", chiku: "chikku", "kaju-kishmish": "kaju-kismis", "cashew-raisin": "kaju-kismis", "coconut": "tender-coconut" };

/** The cup photo for a product, by slug first and then by name. */
export function cupPhoto(p: { slug?: string; name?: string }): string | undefined {
  for (const key of [p.slug, p.name].filter(Boolean).map((s) => norm(s!))) {
    const k = ALIASES[key] ?? key;
    if ((CUPS as readonly string[]).includes(k)) return `/images/cups/${k}.webp`;
  }
  return undefined;
}

// Pack photos (background removed) in public/images/packs. Every flavour ships in the same
// 4 litre box and the same 1 litre family tub, so one photo of each covers the whole menu.
export const BOX_4L = "/images/packs/box-4l.webp";
export const TUB_1L = "/images/packs/tub-1l.webp";

/** The 4 L box photo. Kept as a function so callers stay the same if per-flavour boxes return. */
export function boxPhoto(_p?: { slug?: string; name?: string }): string {
  return BOX_4L;
}
/** The 1 L family tub photo. */
export function tubPhoto(_p?: { slug?: string; name?: string }): string {
  return TUB_1L;
}

export const isBulk = (label?: string) => !!label && /4\s*l(itres?|trs?)?\b|bulk/i.test(label);
export const isFamily = (label?: string) => !!label && !isBulk(label) && /\b1\s*l(itres?|trs?)?\b|family/i.test(label);
export type Pack = "cup" | "family" | "bulk";
export const packOf = (label?: string): Pack => (isBulk(label) ? "bulk" : isFamily(label) ? "family" : "cup");

/** The right photo for a product in a given pack: 4 L box, 1 L tub, or the flavour's own cup. */
export function packPhoto(p: { slug?: string; name?: string }, variantLabel?: string): string | undefined {
  const pack = packOf(variantLabel);
  return pack === "bulk" ? BOX_4L : pack === "family" ? TUB_1L : cupPhoto(p);
}
