import "server-only";
import { Category } from "./models";
import { safeQuery } from "./db";
import { CATEGORIES } from "./site";

export type Range = { slug: string; name: string; description?: string; image?: string };
// The site's other "categories" are pack sizes, not flavour ranges.
const PACKS = ["cups", "family-packs", "tubs", "bulk"];
const NOTES: Record<string, string> = { classic: "The ones everyone grew up on.", "dry-fruits": "Full of nuts and raisins.", "natural-fruits": "Made with real fruit pulp." };
const DEFAULTS: Range[] = CATEGORIES.filter((c) => !PACKS.includes(c.slug)).map((c) => ({ slug: c.slug, name: c.name, description: NOTES[c.slug] }));

/** Flavour ranges, managed in Admin > Flavour ranges. */
export async function getRanges(): Promise<Range[]> {
  const list = await safeQuery(async () => await Category.find({ slug: { $nin: PACKS } }).sort({ order: 1 }).lean(), []);
  if (!list.length) return DEFAULTS;
  return list.filter((c) => c.active !== false).map((c) => ({ slug: c.slug, name: c.name, description: c.description ?? undefined, image: c.image ?? undefined }));
}

/** First visit to the ranges page: copy the built-in ranges into the database so they can be edited. */
export async function ensureRanges() {
  if (await Category.exists({ slug: { $nin: PACKS } })) return;
  await Category.insertMany(DEFAULTS.map((c, i) => ({ ...c, order: i, active: true })));
}
