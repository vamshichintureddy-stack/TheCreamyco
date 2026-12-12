/**
 * Seeds the database with: delivery zones, default settings and (only if the catalogue is empty)
 * clearly-flagged SAMPLE products. Safe to run more than once.
 *   npm run seed
 */
import mongoose from "mongoose";
import { AdminSettings, DeliveryZone, Product } from "../src/lib/models";
import { OFFICIAL_PRODUCTS } from "../src/lib/sample-data";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI missing — add it to .env.local");
  await mongoose.connect(uri, { dbName: process.env.MONGODB_DB || "thecreamyco" });

  await AdminSettings.updateOne({ key: "main" }, { $setOnInsert: { key: "main" } }, { upsert: true });

  if (!(await DeliveryZone.exists({ code: "A" }))) {
    await DeliveryZone.create({
      name: "Hyderabad",
      code: "A",
      etaLabel: "Within 40 minutes",
      etaMinutes: 40,
      fee: 0,
      active: true,
      // Only the company's own PIN is pre-filled. Add every serviceable Hyderabad PIN in Admin → Delivery.
      pincodes: ["500072"],
      note: "Estimate applies to serviceable Hyderabad addresses only; subject to acceptance, stock, hours and capacity.",
    });
    console.log("✓ Zone A (Hyderabad) created with PIN 500072 — add more in Admin → Delivery");
  }
  if (!(await DeliveryZone.exists({ code: "B" }))) {
    await DeliveryZone.create({
      name: "Other Telangana locations",
      code: "B",
      etaLabel: "Within 2 hours",
      etaMinutes: 120,
      fee: 0,
      active: true,
      pincodes: [], // only PINs explicitly enabled by the administrator
    });
    console.log("✓ Zone B (Telangana) created with no PINs — enable locations in Admin → Delivery");
  }

  // Remove legacy sample placeholders if present and upsert the 12 official flavours
  await Product.deleteMany({ isPlaceholder: true });
  for (const prod of OFFICIAL_PRODUCTS) {
    await Product.findOneAndUpdate({ slug: prod.slug }, { $set: prod }, { upsert: true });
  }
  console.log(`✓ Synced ${OFFICIAL_PRODUCTS.length} official ice creams (100 ml Cup, 1 Litre Family Pack, 4 Litres Bulk Tub)`);

  await Promise.all(["User", "Order", "Product", "DeliveryZone", "Coupon", "WebhookEvent", "Notification"].map((m) => mongoose.model(m).syncIndexes()));
  console.log("✓ Indexes synced");
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
