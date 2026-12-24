import mongoose from "mongoose";

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
const g = globalThis as unknown as { _mongoose?: Cache };
const cache: Cache = g._mongoose ?? (g._mongoose = { conn: null, promise: null });

export async function connectDB() {
  if (cache.conn) return cache.conn;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured");
  if (!cache.promise) {
    cache.promise = mongoose.connect(uri, {
      dbName: process.env.MONGODB_DB || "thecreamyco",
      bufferCommands: false,
      serverSelectionTimeoutMS: 8000,
      // DB_AUTO_INDEX=off previews the site without creating new collections or indexes in the database it is pointed at.
      ...(process.env.DB_AUTO_INDEX === "off" && { autoIndex: false, autoCreate: false }),
    });
  }
  try {
    cache.conn = await cache.promise;
    ensureSeed().catch((e) => console.error("[seed]", e));
  } catch (e) {
    cache.promise = null;
    throw e;
  }
  return cache.conn;
}

let seeded = false;
/** First run on an empty database: create delivery zones, settings and labelled sample products. */
async function ensureSeed() {
  if (seeded) return;
  seeded = true;
  const { DeliveryZone, Product, AdminSettings } = await import("./models");
  const { SAMPLE_PRODUCTS } = await import("./sample-data");
  await AdminSettings.updateOne({ key: "main" }, { $setOnInsert: { key: "main" } }, { upsert: true });
  if (!(await DeliveryZone.exists({}))) {
    await DeliveryZone.create([
      { name: "Hyderabad", code: "A", etaLabel: "Within 40 minutes", etaMinutes: 40, active: true, pincodes: ["500072"] },
      { name: "Other Telangana locations", code: "B", etaLabel: "Within 2 hours", etaMinutes: 120, active: true, pincodes: [] },
    ]);
  }
  if (!(await Product.exists({}))) await Product.insertMany(SAMPLE_PRODUCTS);
}

/** Run a DB read for a public page; returns fallback if the DB is unreachable so pages still render. */
let downUntil = 0;
export async function safeQuery<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  if (Date.now() < downUntil) return fallback; // avoid stacking timeouts while the DB is unreachable
  try {
    await connectDB();
    return await fn();
  } catch (e) {
    console.error("[db] query failed:", (e as Error).message);
    if (!cache.conn) downUntil = Date.now() + 30_000;
    return fallback;
  }
}

/** Convert mongoose lean docs to plain serialisable JSON for client components. */
export function plain<T>(v: unknown): T {
  return JSON.parse(JSON.stringify(v));
}
