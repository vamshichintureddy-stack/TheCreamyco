import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { safeQuery } from "@/lib/db";
import { Product } from "@/lib/models";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/about", "/products", "/pricing", "/manufacturing", "/catering", "/wholesale", "/become-a-distributor", "/retailer-registration", "/gallery", "/contact", "/faq", "/policies/privacy", "/policies/terms", "/policies/cancellation-refund", "/policies/shipping-delivery"];
  const products = await safeQuery(async () => await Product.find({ status: "active", isPlaceholder: { $ne: true } }).select("slug updatedAt").lean(), []);
  return [
    ...pages.map((p) => ({ url: `${SITE.url}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...products.map((p) => ({ url: `${SITE.url}/products/${p.slug}`, lastModified: p.updatedAt as Date, priority: 0.8 })),
  ];
}
