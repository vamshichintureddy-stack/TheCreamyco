import { z } from "zod";
import type { Model } from "mongoose";
import { Banner, Catalogue, Category, Coupon, DeliveryZone, Enquiry, Event, Product, Review, Testimonial, EVENT_CATEGORIES } from "./models";

const str = z.string().trim();
const optStr = z.string().trim().optional().or(z.literal("")).transform((v) => v || undefined);
const num = z.coerce.number();
// Optional number: a blank box (sent as null or "") means "not set".
const optNum = z.union([z.literal(""), z.null(), z.coerce.number()]).optional().transform((v) => (v === "" || v === null ? undefined : v));
const date = z.union([z.coerce.date(), z.literal(""), z.null()]).optional().transform((v) => (v ? v : undefined));
const httpUrl = z.string().trim().url().refine((v) => /^https?:\/\//i.test(v), "Use a link that starts with https://");
// Optional media link: an https:// URL or a path on this site such as /images/x.jpg.
const optUrl = z
  .union([httpUrl, z.string().trim().regex(/^\/(?!\/)[^\s]*$/, "Use an https:// link"), z.literal("")])
  .optional()
  .transform((v) => v || undefined);
// A photo or file: an https:// link, one of our uploads (/media/...) or a picture that ships with the site.
const fileUrl = z.union([httpUrl, z.string().trim().regex(/^\/(media|images|videos)\/[\w./-]+$/, "Use an https:// link")]);
export const optFile = z.union([fileUrl, z.literal(""), z.null()]).optional().transform((v) => v || undefined);
const slug = str.toLowerCase().regex(/^[a-z0-9-]+$/, "Slug may use lowercase letters, numbers and hyphens");

const variant = z.object({
  _id: z.string().optional(),
  sku: str.min(1, "SKU required"),
  label: str.min(1, "Variant label required"),
  size: optStr,
  packaging: optStr,
  price: num.min(0),
  mrp: z.coerce.number().optional(),
  stock: num.int().min(0),
  lowStockThreshold: num.int().min(0).default(5),
  active: z.boolean().default(true),
  image: optFile,
  wholesale: z.boolean().optional(),
});

export type Resource = { model: Model<any>; module: string; schema: z.ZodType<any>; search?: string[]; sort?: Record<string, 1 | -1> };

export const RESOURCES: Record<string, Resource> = {
  products: {
    model: Product,
    module: "products",
    search: ["name", "flavour", "slug"],
    sort: { order: 1, createdAt: -1 },
    schema: z.object({
      name: str.min(2),
      slug,
      flavour: optStr,
      category: optStr,
      shortDescription: optStr,
      description: optStr,
      images: z.array(fileUrl).default([]),
      accent: optStr,
      variants: z.array(variant).min(1, "Add at least one size/variant"),
      ingredients: optStr,
      allergens: optStr,
      storage: optStr,
      featured: z.boolean().default(false),
      isPlaceholder: z.boolean().default(false),
      status: z.enum(["active", "draft", "archived"]).default("draft"),
      order: num.default(0),
    }),
  },
  categories: {
    model: Category,
    module: "products",
    sort: { order: 1 },
    schema: z.object({ name: str.min(2), slug, description: optStr, image: optUrl, order: num.default(0), active: z.boolean().default(true) }),
  },
  zones: {
    model: DeliveryZone,
    module: "delivery",
    sort: { code: 1 },
    schema: z.object({
      name: str.min(2),
      code: str.min(1).max(4),
      pincodes: z.array(str.regex(/^[1-9]\d{5}$/, "Each PIN must be 6 digits")).default([]),
      active: z.boolean().default(true),
      fee: num.min(0).default(0),
      freeAbove: num.min(0).default(0),
      minOrder: num.min(0).default(0),
      etaLabel: str.min(2),
      etaMinutes: num.min(0).default(0),
      note: optStr,
    }),
  },
  coupons: {
    model: Coupon,
    module: "coupons",
    search: ["code"],
    schema: z.object({
      code: str.toUpperCase().min(3).max(30),
      type: z.enum(["percent", "flat"]),
      value: num.min(0),
      maxDiscount: optNum,
      minOrder: num.min(0).default(0),
      startsAt: date,
      endsAt: date,
      usageLimit: optNum,
      active: z.boolean().default(true),
    }),
  },
  testimonials: {
    model: Testimonial,
    module: "content",
    search: ["name", "quote"],
    sort: { order: 1, createdAt: -1 },
    schema: z.object({
      name: str.min(2),
      context: optStr,
      quote: str.min(5),
      status: z.enum(["pending", "approved", "rejected"]),
      published: z.boolean().default(false),
      order: num.default(0),
    }),
  },
  events: {
    model: Event,
    module: "content",
    search: ["name", "venue", "location"],
    sort: { date: -1, createdAt: -1 },
    schema: z.object({
      name: str.min(2),
      category: z.enum(EVENT_CATEGORIES),
      date,
      venue: optStr,
      location: optStr,
      description: optStr,
      images: z.array(fileUrl).default([]),
      video: optUrl,
      showInServed: z.boolean().default(false),
      published: z.boolean().default(false),
    }),
  },
  catalogues: {
    model: Catalogue,
    module: "content",
    schema: z.object({ title: str.min(2), kind: z.enum(["product", "wholesale", "pricelist", "other"]), url: fileUrl, published: z.boolean().default(false) }),
  },
  banners: {
    model: Banner,
    module: "content",
    sort: { order: 1, createdAt: -1 },
    schema: z.object({
      title: str.min(2, "Write a heading").max(90),
      text: optStr,
      image: optFile,
      mobileImage: optFile,
      buttonLabel: optStr,
      buttonLink: optUrl,
      order: num.default(0),
      active: z.boolean().default(false),
      startsAt: date,
      endsAt: date,
    }),
  },
  // Reviews are written by customers. The team can only approve or reject them.
  reviews: {
    model: Review,
    module: "reviews",
    search: ["name", "productName", "text"],
    schema: z.object({ status: z.enum(["pending", "approved", "rejected"]) }).transform((d) => ({ ...d, reviewedAt: new Date() })),
  },
  enquiries: {
    model: Enquiry,
    module: "enquiries",
    search: ["name", "company", "mobile", "email"],
    schema: z.object({ status: z.enum(["New", "Contacted", "In Progress", "Completed", "Rejected"]), notes: optStr }),
  },
};
