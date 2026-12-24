import { z } from "zod";
import { BUSINESS_TYPES, MONTHLY_VOLUMES } from "./trade-shared";

export const mobile = z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number");
export const email = z.string().trim().toLowerCase().email("Enter a valid email address");
export const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(200, "Password is too long")
  .regex(/[A-Za-z]/, "Password needs a letter")
  .regex(/\d/, "Password needs a number");
export const pincode = z
  .string()
  .trim()
  .refine((v) => v === "" || /^[1-9]\d{5}$/.test(v), "Enter a valid 6-digit PIN code");

export const registerSchema = z
  .object({ name: z.string().trim().min(2, "Enter your full name").max(80), mobile, email, password, confirmPassword: z.string() })
  .refine((d) => d.password === d.confirmPassword, { message: "Passwords do not match", path: ["confirmPassword"] });

export const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password").max(200) });

export const addressSchema = z
  .object({
    label: z.string().trim().max(30).optional().default("Home"),
    name: z.string().trim().min(2, "Enter the recipient's name").max(80),
    mobile,
    house: z.string().trim().min(1, "Enter house / flat number").max(120),
    street: z.string().trim().min(2, "Enter street").max(160),
    area: z.string().trim().min(2, "Enter area").max(120),
    city: z.string().trim().min(2, "Enter city").max(80),
    district: z.string().trim().min(2, "Enter district").max(80),
    state: z.string().trim().min(2, "Enter state").max(80),
    pincode: pincode.optional().default(""),
    landmark: z.string().trim().max(120).optional(),
    lat: z.number().min(-90).max(90).optional(),
    lng: z.number().min(-180).max(180).optional(),
  })
  .refine(
    (d) => (typeof d.lat === "number" && typeof d.lng === "number") || /^[1-9]\d{5}$/.test(d.pincode || ""),
    { message: "Share your current GPS location (latitude & longitude) or enter a 6-digit PIN code.", path: ["lat"] }
  );

export const cartLines = z.array(z.object({ productId: z.string().max(40), sku: z.string().max(60), qty: z.number().int().min(1).max(1000) })).max(50);

export const checkoutSchema = z.object({
  items: cartLines.min(1, "Your cart is empty"),
  customer: z.object({ name: z.string().trim().min(2).max(80), email: email.pipe(z.string().max(120)), mobile }),
  address: addressSchema,
  instructions: z.string().trim().max(400).optional(),
  couponCode: z.string().trim().max(30).optional(),
  whatsappOptIn: z.boolean().optional().default(false),
  saveAddress: z.boolean().optional(),
  paymentMethod: z.enum(["online", "cod"]).optional().default("online"),
});

export const enquirySchema = z.object({
  type: z.enum(["wholesale", "distributor", "catering", "general", "partnership", "quote", "bulk"]),
  name: z.string().trim().min(2, "Enter your name").max(80),
  company: z.string().trim().max(120).optional(),
  email: z.union([email, z.literal("")]).optional(),
  mobile,
  city: z.string().trim().max(80).optional(),
  eventDate: z.string().trim().max(40).optional(),
  guests: z.string().trim().max(40).optional(),
  quantity: z.string().trim().max(80).optional(),
  message: z.string().trim().max(2000).optional(),
  website: z.string().max(0).optional(), // honeypot
});

export const gstNumber = z.string().trim().toUpperCase().refine((v) => v === "" || /^[0-3]\d[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(v), "That GST number doesn't look right. It has 15 characters, such as 36ABCDE1234F1Z5. You can also leave it blank.");

const tradeFields = {
  fullName: z.string().trim().min(2, "Enter your full name").max(80),
  businessName: z.string().trim().min(2, "Enter your business name").max(120),
  mobile,
  email: email.pipe(z.string().max(120)),
  city: z.string().trim().min(2, "Enter your city").max(80),
  area: z.string().trim().min(2, "Enter your area").max(120),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code"),
  businessType: z.enum(BUSINESS_TYPES, "Choose your business type"),
  expectedMonthly: z.enum(MONTHLY_VOLUMES, "Choose your expected monthly order"),
  gst: gstNumber.optional().default(""),
  address: z.string().trim().min(8, "Enter your full business address").max(400),
};
export const tradeApplicationSchema = z.object({
  kind: z.enum(["retailer", "distributor"]),
  ...tradeFields,
  message: z.string().trim().max(1000).optional().default(""),
  website: z.string().max(200).optional(), // honeypot
});
/** What a retailer may change themselves. The email is their login and stays with us. */
export const tradeDetailsSchema = z.object({
  fullName: tradeFields.fullName, businessName: tradeFields.businessName, mobile, city: tradeFields.city, area: tradeFields.area,
  pincode: tradeFields.pincode, businessType: tradeFields.businessType, gst: tradeFields.gst, address: tradeFields.address,
});
