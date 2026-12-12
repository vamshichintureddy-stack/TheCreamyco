import { z } from "zod";

export const mobile = z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number");
export const email = z.string().trim().toLowerCase().email("Enter a valid email address");
export const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Za-z]/, "Password needs a letter")
  .regex(/\d/, "Password needs a number");
export const pincode = z
  .string()
  .trim()
  .refine((v) => v === "" || /^[1-9]\d{5}$/.test(v), "Enter a valid 6-digit PIN code");

export const registerSchema = z
  .object({ name: z.string().trim().min(2, "Enter your full name").max(80), mobile, email, password, confirmPassword: z.string() })
  .refine((d) => d.password === d.confirmPassword, { message: "Passwords do not match", path: ["confirmPassword"] });

export const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password") });

export const addressSchema = z
  .object({
    label: z.string().trim().max(30).optional().default("Home"),
    name: z.string().trim().min(2, "Enter the recipient's name"),
    mobile,
    house: z.string().trim().min(1, "Enter house / flat number"),
    street: z.string().trim().min(2, "Enter street"),
    area: z.string().trim().min(2, "Enter area"),
    city: z.string().trim().min(2, "Enter city"),
    district: z.string().trim().min(2, "Enter district"),
    state: z.string().trim().min(2, "Enter state"),
    pincode: pincode.optional().default(""),
    landmark: z.string().trim().max(120).optional(),
    lat: z.number().min(-90).max(90).optional(),
    lng: z.number().min(-180).max(180).optional(),
  })
  .refine(
    (d) => (typeof d.lat === "number" && typeof d.lng === "number") || /^[1-9]\d{5}$/.test(d.pincode || ""),
    { message: "Share your current GPS location (latitude & longitude) or enter a 6-digit PIN code.", path: ["lat"] }
  );

export const cartLines = z.array(z.object({ productId: z.string(), sku: z.string(), qty: z.number().int().min(1).max(1000) })).max(50);

export const checkoutSchema = z.object({
  items: cartLines.min(1, "Your cart is empty"),
  customer: z.object({ name: z.string().trim().min(2), email, mobile }),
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
