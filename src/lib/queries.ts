import { safeQuery, plain } from "./db";
import { Banner, Catalogue, Event, Product, Review, Testimonial } from "./models";
import { SAMPLE_PRODUCTS } from "./sample-data";
import type { ProductDTO } from "./types";

/** If the database is unreachable or empty, fall back to the official catalogue definition. */
export const sampleDTOs = (): ProductDTO[] =>
  SAMPLE_PRODUCTS.map((p, i) => ({ ...p, _id: `sample${i}` }) as unknown as ProductDTO);

export async function getFeatured(limit = 12): Promise<{ products: ProductDTO[]; fromDb: boolean }> {
  const list = await safeQuery(
    async () =>
      plain<ProductDTO[]>(
        await Product.find({ status: "active" }).sort({ featured: -1, order: 1, createdAt: -1 }).limit(limit).lean()
      ),
    null as ProductDTO[] | null
  );
  if (list && list.length) return { products: list, fromDb: true };
  return { products: sampleDTOs().slice(0, limit), fromDb: false };
}

export type ProductFilters = { q?: string; category?: string; flavour?: string; availability?: string; sort?: string };

const PACK_REGEX: Record<string, RegExp> = {
  cups: /100\s*ml|cup/i,
  "family-packs": /family|1\s*litre|1\s*l\b/i,
  tubs: /family|1\s*litre|4\s*litre|tub/i,
  bulk: /4\s*litre|4\s*l\b|bulk/i,
};

const CATEGORY_ALIAS: Record<string, string> = {
  premium: "dry-fruits",
  special: "natural-fruits",
};

function matchesCategory(p: ProductDTO, category?: string): boolean {
  if (!category) return true;
  const packRx = PACK_REGEX[category];
  if (packRx) {
    return p.variants.some((v) => v.active !== false && (packRx.test(v.size || "") || packRx.test(v.label || "")));
  }
  const mapped = CATEGORY_ALIAS[category] ?? category;
  return p.category === mapped;
}

export async function getProducts(f: ProductFilters) {
  const list = await safeQuery(async () => {
    const filter: Record<string, unknown> = { status: "active" };
    if (f.category) {
      if (f.category === "cups") {
        filter.variants = {
          $elemMatch: {
            active: { $ne: false },
            $or: [{ size: { $regex: "100\\s*ml", $options: "i" } }, { label: { $regex: "cup", $options: "i" } }],
          },
        };
      } else if (f.category === "family-packs" || f.category === "tubs") {
        filter.variants = {
          $elemMatch: {
            active: { $ne: false },
            $or: [{ size: { $regex: "1\\s*litre", $options: "i" } }, { label: { $regex: "family", $options: "i" } }],
          },
        };
      } else if (f.category === "bulk") {
        filter.variants = {
          $elemMatch: {
            active: { $ne: false },
            $or: [{ size: { $regex: "4\\s*litre", $options: "i" } }, { label: { $regex: "bulk", $options: "i" } }],
          },
        };
      } else {
        filter.category = CATEGORY_ALIAS[f.category] ?? f.category;
      }
    }
    if (f.flavour) filter.flavour = f.flavour;
    if (f.q) {
      const rx = { $regex: f.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
      filter.$or = [{ name: rx }, { flavour: rx }, { shortDescription: rx }];
    }
    if (f.availability === "in") {
      filter.$and = [...((filter.$and as unknown[]) || []), { variants: { $elemMatch: { stock: { $gt: 0 }, active: true } } }];
    }
    return plain<ProductDTO[]>(await Product.find(filter).sort({ order: 1, createdAt: -1 }).lean());
  }, null as ProductDTO[] | null);

  let products = list ?? [];
  const fromDb = list !== null;
  const dbEmpty = !fromDb || (products.length === 0 && !(await safeQuery(() => Product.exists({ status: "active" }), null)));

  if (dbEmpty) {
    const q = f.q?.toLowerCase();
    products = sampleDTOs().filter(
      (p) =>
        matchesCategory(p, f.category) &&
        (!f.flavour || p.flavour === f.flavour) &&
        (!q || [p.name, p.flavour, p.shortDescription].some((x) => x?.toLowerCase().includes(q)))
    );
  }

  const minPrice = (p: ProductDTO) => (p.variants.length ? Math.min(...p.variants.map((v) => v.price)) : 0);
  if (f.sort === "price-asc") products.sort((a, b) => minPrice(a) - minPrice(b));
  if (f.sort === "price-desc") products.sort((a, b) => minPrice(b) - minPrice(a));
  if (f.sort === "popular") products.sort((a, b) => (b.soldCount ?? 0) - (a.soldCount ?? 0));

  let flavours = await safeQuery(
    async () => (await Product.distinct("flavour", { status: "active" })).filter(Boolean) as string[],
    [] as string[]
  );
  if (dbEmpty) flavours = [...new Set(sampleDTOs().map((p) => p.flavour!).filter(Boolean))];
  return { products, flavours, dbOk: fromDb && !dbEmpty };
}

export async function getProduct(slug: string) {
  const p = await safeQuery(async () => plain<ProductDTO | null>(await Product.findOne({ slug, status: "active" }).lean()), null);
  if (!p) return null;
  const related = await safeQuery(
    async () =>
      plain<ProductDTO[]>(
        await Product.find({
          status: "active",
          _id: { $ne: p._id },
          $or: [{ category: p.category }, { flavour: p.flavour }],
        })
          .limit(4)
          .lean()
      ),
    []
  );
  return { product: p, related };
}

export const getTestimonials = () =>
  safeQuery(
    async () =>
      plain<{ _id: string; name: string; context?: string; quote: string }[]>(
        await Testimonial.find({ status: "approved", published: true }).sort({ order: 1 }).limit(12).lean()
      ),
    []
  );

export type ReviewDTO = { _id: string; product: string; productName?: string; name: string; rating: number; text: string; photos: string[]; createdAt: string };

/** Approved reviews only. All of them come from delivered orders. */
export const getReviews = (product?: string, limit = 12) =>
  safeQuery(
    async () => plain<ReviewDTO[]>(await Review.find({ status: "approved", ...(product ? { product } : {}) }).sort({ createdAt: -1 }).limit(limit).select("product productName name rating text photos createdAt").lean()),
    [] as ReviewDTO[]
  );

/** Average and count, or null while there are no approved reviews. */
export const getRating = (product: string) =>
  safeQuery(async () => {
    const list = await Review.find({ status: "approved", product }).select("rating").lean();
    return list.length ? { avg: Math.round((list.reduce((s, r) => s + r.rating, 0) / list.length) * 10) / 10, count: list.length } : null;
  }, null);

export type BannerDTO = { _id: string; title: string; text?: string; image?: string; mobileImage?: string; buttonLabel?: string; buttonLink?: string };
export const getBanners = () =>
  safeQuery(async () => {
    const now = new Date();
    const dayAgo = new Date(now.getTime() - 86400_000); // an end date counts until the end of that day
    return plain<BannerDTO[]>(
      await Banner.find({ active: true, $and: [{ $or: [{ startsAt: null }, { startsAt: { $lte: now } }] }, { $or: [{ endsAt: null }, { endsAt: { $gte: dayAgo } }] }] })
        .sort({ order: 1, createdAt: -1 }).limit(5).select("title text image mobileImage buttonLabel buttonLink").lean()
    );
  }, [] as BannerDTO[]);

export type EventDTO = {
  _id: string;
  name: string;
  category: string;
  date?: string;
  venue?: string;
  location?: string;
  description?: string;
  images: string[];
  video?: string;
  showInServed?: boolean;
};

export const getEvents = (filter: Record<string, unknown> = {}, limit = 60) =>
  safeQuery(
    async () => plain<EventDTO[]>(await Event.find({ published: true, ...filter }).sort({ date: -1, createdAt: -1 }).limit(limit).lean()),
    []
  );

export const getCatalogues = () =>
  safeQuery(async () => {
    const all = plain<{ _id: string; title: string; kind: string; url: string; updatedAt: string }[]>(
      await Catalogue.find({ published: true }).sort({ updatedAt: -1 }).lean()
    );
    const latest = new Map<string, (typeof all)[number]>();
    for (const c of all) if (!latest.has(c.kind)) latest.set(c.kind, c);
    return [...latest.values()];
  }, []);
