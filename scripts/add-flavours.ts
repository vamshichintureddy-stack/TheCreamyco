/**
 * Adds new flavours to the catalogue without touching existing products.
 * Prices and stock are copied from a similar flavour already in the database.
 *   npx tsx --env-file=.env.local scripts/add-flavours.ts
 */
import mongoose from "mongoose";
import { Product } from "../src/lib/models";

const NEW = [
  { name: "Tutti Frutti", slug: "tutti-frutti", category: "classic", flavour: "Classic Range", like: "vanilla", accent: "#F3E6CC", short: "Creamy vanilla base loaded with colourful candied fruit bits." },
  { name: "Pista", slug: "pista", category: "dry-fruits", flavour: "Dry Fruits Range", like: "raj-bhog", accent: "#C9D6A3", short: "Pistachio ice cream studded with chopped roasted pistachios." },
  { name: "Mango", slug: "mango", category: "natural-fruits", flavour: "Natural Fruits Range", like: "kala-jamun", accent: "#F2B84B", short: "Real mango pulp churned into a rich, sunny scoop." },
  { name: "Black Currant", slug: "black-currant", category: "natural-fruits", flavour: "Natural Fruits Range", like: "kala-jamun", accent: "#9C6FA8", short: "Tangy black currant ice cream with whole berry pieces." },
  { name: "Tender Coconut", slug: "tender-coconut", category: "natural-fruits", flavour: "Natural Fruits Range", like: "seethapal", accent: "#EFEBDD", short: "Tender coconut churned into a light, creamy, refreshing scoop." },
];

async function main() {
  await mongoose.connect(process.env.MONGODB_URI!, { dbName: process.env.MONGODB_DB || "thecreamyco" });
  const maxOrder = (await Product.findOne({}).sort({ order: -1 }).select("order").lean()) as { order?: number } | null;
  let order = (maxOrder?.order ?? 11) + 1;
  for (const n of NEW) {
    if (await Product.exists({ slug: n.slug })) { console.log(`- ${n.name}: already there, left as is`); continue; }
    const ref = (await Product.findOne({ slug: n.like }).lean()) as any;
    if (!ref) throw new Error(`reference ${n.like} missing`);
    const variants = ref.variants.map((v: any) => ({
      sku: v.sku.replace(n.like, n.slug), label: v.label, size: v.size, packaging: v.packaging,
      price: v.price, mrp: v.mrp, stock: v.stock, lowStockThreshold: v.lowStockThreshold, active: v.active,
    }));
    await Product.create({
      name: n.name, slug: n.slug, flavour: n.flavour, category: n.category, accent: n.accent,
      shortDescription: n.short,
      description: `${n.short} Crafted with 35–40% organic cream. Available in 100 ml Cup, 1 Litre Family Pack, and 4 Litres Bulk Tub.`,
      images: [], ingredients: ref.ingredients, storage: ref.storage,
      variants, featured: true, isPlaceholder: false, status: "active", order: order++,
    });
    console.log(`+ ${n.name}: ${variants.map((v: any) => `${v.size} ₹${v.price} (stock ${v.stock})`).join(", ")}  [copied from ${ref.name}]`);
  }
  await mongoose.disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
