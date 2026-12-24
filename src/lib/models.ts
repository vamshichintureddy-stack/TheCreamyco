import mongoose, { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const ts = { timestamps: true } as const;

// ---------- Users ----------
export const ROLES = ["customer", "super_admin", "admin", "order_manager", "content_manager", "retailer", "distributor"] as const;
export type Role = (typeof ROLES)[number];

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, unique: true },
    mobile: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ROLES, default: "customer", index: true },
    emailVerified: { type: Boolean, default: false },
    mobileVerified: { type: Boolean, default: false },
    whatsappOptIn: { type: Boolean, default: false },
    emailToken: String,
    emailTokenExpires: Date,
    resetToken: String,
    resetTokenExpires: Date,
    otpHash: String,
    otpExpires: Date,
    otpAttempts: { type: Number, default: 0 },
    tokenVersion: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
    lastLoginAt: Date,
  },
  ts
);

// ---------- Addresses ----------
const AddressFields = {
  label: { type: String, default: "Home" },
  name: { type: String, required: true },
  mobile: { type: String, required: true },
  house: { type: String, required: true },
  street: { type: String, required: true },
  area: { type: String, required: true },
  city: { type: String, required: true },
  district: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, default: "" },
  landmark: String,
  lat: Number,
  lng: Number,
};
const AddressSchema = new Schema(
  { user: { type: Schema.Types.ObjectId, ref: "User", index: true, required: true }, ...AddressFields, isDefault: Boolean },
  ts
);

// ---------- Catalog ----------
const CategorySchema = new Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: String,
    image: String,
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  ts
);

const VariantSchema = new Schema({
  sku: { type: String, required: true },
  label: { type: String, required: true }, // e.g. "500 ml Tub"
  size: String, // e.g. "500 ml"
  packaging: String,
  price: { type: Number, required: true, min: 0 }, // INR, inclusive of taxes
  mrp: Number,
  stock: { type: Number, default: 0, min: 0 },
  lowStockThreshold: { type: Number, default: 5 },
  active: { type: Boolean, default: true },
  image: String, // photo of this pack, e.g. the 4 litre carton of this flavour
  wholesale: Boolean, // sold in the wholesale section; when not set, 4 litre packs are
});

const ProductSchema = new Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    flavour: { type: String, index: true },
    category: { type: String, index: true }, // category slug
    shortDescription: String,
    description: String,
    images: [String],
    accent: { type: String, default: "#f3ecff" }, // flavour colour for artwork
    variants: [VariantSchema],
    ingredients: String, // only verified company-supplied info
    allergens: String,
    storage: String,
    featured: { type: Boolean, default: false },
    isPlaceholder: { type: Boolean, default: false }, // sample product until admin replaces
    status: { type: String, enum: ["active", "draft", "archived"], default: "active", index: true },
    soldCount: { type: Number, default: 0 },
    order: { type: Number, default: 0 },
  },
  ts
);

const StockMovementSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", index: true },
    sku: String,
    change: Number,
    reason: { type: String, enum: ["order", "cancellation", "adjustment", "restock", "refund"] },
    note: String,
    order: { type: Schema.Types.ObjectId, ref: "Order" },
    by: { type: Schema.Types.ObjectId, ref: "User" },
    balanceAfter: Number,
  },
  ts
);

// ---------- Cart & wishlist ----------
const CartSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", unique: true },
    items: [{ productId: String, sku: String, qty: Number }],
  },
  ts
);
const WishlistSchema = new Schema(
  { user: { type: Schema.Types.ObjectId, ref: "User", unique: true }, products: [String] },
  ts
);

// ---------- Delivery ----------
const DeliveryZoneSchema = new Schema(
  {
    name: { type: String, required: true },
    code: { type: String, required: true }, // A, B ...
    pincodes: [{ type: String }],
    active: { type: Boolean, default: true },
    fee: { type: Number, default: 0 },
    freeAbove: { type: Number, default: 0 }, // 0 = never free
    minOrder: { type: Number, default: 0 },
    etaLabel: { type: String, default: "" }, // "Within 40 minutes"
    etaMinutes: { type: Number, default: 0 },
    note: String,
  },
  ts
);

const CouponSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: ["percent", "flat"], default: "percent" },
    value: { type: Number, required: true },
    maxDiscount: Number,
    minOrder: { type: Number, default: 0 },
    startsAt: Date,
    endsAt: Date,
    usageLimit: Number,
    used: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  ts
);

// ---------- Orders & payments ----------
export const ORDER_STATUSES = [
  "Order Placed",
  "Payment Confirmed",
  "Order Accepted",
  "Preparing",
  "Ready for Dispatch",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
  "Payment Failed",
  "Refund Initiated",
  "Refunded",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

const OrderSchema = new Schema(
  {
    orderNo: { type: String, required: true, unique: true },
    invoiceNo: String, // given once the order is confirmed, e.g. CRM/2026/27-W01
    user: { type: Schema.Types.ObjectId, ref: "User", index: true },
    channel: { type: String, enum: ["retail", "wholesale"], default: "retail", index: true },
    trade: { account: { type: Schema.Types.ObjectId, ref: "TradeAccount", index: true }, kind: String, businessName: String, gst: String },
    customer: { name: String, email: String, mobile: String },
    address: new Schema(AddressFields, { _id: false }),
    instructions: String,
    items: [
      {
        product: { type: Schema.Types.ObjectId, ref: "Product" },
        name: String,
        sku: String,
        variantLabel: String,
        price: Number,
        qty: Number,
        lineTotal: Number,
      },
    ],
    subtotal: Number,
    discount: { type: Number, default: 0 },
    couponCode: String,
    deliveryFee: Number, // before GST
    handlingFee: { type: Number, default: 0 },
    deliveryGst: { type: Number, default: 0 }, // GST on delivery + handling, charged on top
    charges: {
      distanceKm: Number,
      freeKm: Number,
      chargeableKm: Number,
      perKm: Number,
      handlingLabel: String,
      gstPercent: Number,
      waived: Boolean,
      capped: Boolean,
    },
    tax: { type: Number, default: 0 }, // GST included in item prices
    total: Number,
    currency: { type: String, default: "INR" },
    zone: { code: String, name: String, etaLabel: String },
    deliveryLocation: {
      originHub: String,
      originPincode: String,
      originLat: Number,
      originLng: Number,
      region: String,
      area: String,
      district: String,
      distanceKm: Number,
      etaLabel: String,
      etaMinutes: Number,
      tierLabel: String,
      aiAnalysis: String,
      locationSource: String,
      mapsUrl: String,
    },
    status: { type: String, enum: ORDER_STATUSES, default: "Order Placed", index: true },
    paymentStatus: {
      type: String,
      enum: ["pending", "cod_pending", "paid", "failed", "refund_initiated", "refunded", "partially_refunded"],
      default: "pending",
      index: true,
    },
    paymentMethod: { type: String, enum: ["online", "cod"], default: "online", index: true },
    razorpayOrderId: { type: String, index: true },
    razorpayPaymentId: String,
    paidAt: Date,
    stockDeducted: { type: Boolean, default: false },
    stockIssue: { type: Boolean, default: false },
    whatsappOptIn: { type: Boolean, default: false },
    history: [{ status: String, at: Date, by: String, note: String }],
    deliveryInfo: { partner: String, contact: String, note: String },
    cancelReason: String,
  },
  ts
);

const PaymentSchema = new Schema(
  {
    order: { type: Schema.Types.ObjectId, ref: "Order", index: true },
    paymentMethod: { type: String, enum: ["online", "cod"], default: "online", index: true },
    razorpayOrderId: { type: String, index: true },
    razorpayPaymentId: { type: String, index: true },
    amount: Number, // paise
    status: String, // created/authorized/captured/failed/refunded
    method: String,
    source: { type: String, enum: ["checkout_verify", "webhook", "admin"] },
    raw: Schema.Types.Mixed,
    refundId: String,
  },
  ts
);

const WebhookEventSchema = new Schema(
  { provider: String, eventId: { type: String, unique: true }, event: String, processedAt: Date },
  ts
);

// ---------- Content ----------
const TestimonialSchema = new Schema(
  {
    name: { type: String, required: true },
    context: String, // e.g. "Wedding catering, Kukatpally"
    quote: { type: String, required: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    published: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  ts
);

export const EVENT_CATEGORIES = ["Wedding", "Birthday", "Corporate", "Private Celebration", "Manufacturing", "Products", "Other"] as const;
const EventSchema = new Schema(
  {
    name: { type: String, required: true },
    category: { type: String, enum: EVENT_CATEGORIES, default: "Other" },
    date: Date,
    venue: String,
    location: String,
    description: String,
    images: [String],
    video: String,
    showInServed: { type: Boolean, default: false }, // "Where We Have Served"
    published: { type: Boolean, default: false },
  },
  ts
);

const EnquirySchema = new Schema(
  {
    type: { type: String, enum: ["wholesale", "distributor", "catering", "general", "partnership", "quote", "bulk"], default: "general" },
    name: { type: String, required: true },
    company: String,
    email: String,
    mobile: { type: String, required: true },
    city: String,
    eventDate: String,
    guests: String,
    quantity: String,
    message: String,
    status: { type: String, enum: ["New", "Contacted", "In Progress", "Completed", "Rejected"], default: "New" },
    notes: String,
  },
  ts
);

const CatalogueSchema = new Schema(
  {
    title: { type: String, required: true },
    kind: { type: String, enum: ["product", "wholesale", "pricelist", "other"], default: "product" },
    url: { type: String, required: true },
    published: { type: Boolean, default: false },
  },
  ts
);

const NotificationSchema = new Schema(
  {
    channel: { type: String, enum: ["email", "whatsapp"] },
    to: String,
    template: String,
    subject: String,
    payload: Schema.Types.Mixed,
    status: { type: String, enum: ["queued", "sent", "delivered", "read", "failed", "skipped"], default: "queued", index: true },
    providerId: { type: String, index: true },
    attempts: { type: Number, default: 0 },
    error: String,
    order: { type: Schema.Types.ObjectId, ref: "Order" },
  },
  ts
);

const AdminSettingsSchema = new Schema(
  {
    key: { type: String, default: "main", unique: true },
    company: {
      name: String,
      phone: String,
      phone2: String,
      email: String,
      whatsapp: String,
      address: String,
      companyMap: String,
      storeMap: String,
    },
    social: { instagram: String, facebook: String, youtube: String },
    delivery: {
      paused: { type: Boolean, default: false },
      acceptingOrders: { type: Boolean, default: true },
      openTime: { type: String, default: "10:00" },
      closeTime: { type: String, default: "22:00" },
      restrictionMessage: String,
      pricing: {
        enabled: Boolean,
        storeName: String,
        storeLat: Number,
        storeLng: Number,
        freeKm: Number,
        perKm: Number,
        maxFee: Number,
        freeAbove: Number,
        handlingFee: Number,
        handlingLabel: String,
        gstPercent: Number,
      },
    },
    taxPercent: { type: Number, default: 0 }, // prices are tax-inclusive; set when GST is configured
    wholesale: { minUnits: { type: Number, default: 0 } }, // fewest 4 L cartons per wholesale order, 0 = no minimum
    seo: { title: String, description: String, gaId: String, searchConsole: String },
    invoice: { legalName: String, business: String, location: String, bankName: String, accountName: String, accountNo: String, branch: String, ifsc: String, upi: String, terms: String },
    profile: { intro: String, story: String, manufacturing: String, wholesale: String, distributor: String, pdfUrl: String },
    notify: {
      adminWhatsapp: { type: Boolean, default: true },
      adminEmail: { type: Boolean, default: true },
      customerWhatsapp: { type: Boolean, default: true },
      customerEmail: { type: Boolean, default: true },
    },
  },
  ts
);

const AuditLogSchema = new Schema(
  {
    actor: { type: Schema.Types.ObjectId, ref: "User" },
    actorEmail: String,
    action: String,
    entity: String,
    entityId: String,
    meta: Schema.Types.Mixed,
    ip: String,
  },
  ts
);

const PinLookupSchema = new Schema(
  {
    pincode: { type: String, required: true, unique: true, index: true },
    area: { type: String, required: true },
    district: { type: String, required: true },
    region: { type: String, required: true },
    distanceKm: { type: Number, required: true },
    etaLabel: { type: String, required: true },
    etaMinutes: { type: Number, required: true },
    tierLabel: String,
    aiSummary: String,
    lat: Number,
    lng: Number,
    checkedCount: { type: Number, default: 1 },
    lastCheckedAt: { type: Date, default: Date.now, index: true },
  },
  ts
);

function m<T extends Schema>(name: string, schema: T): Model<InferSchemaType<T>> {
  return (models[name] as Model<InferSchemaType<T>>) || model(name, schema);
}

export const User = m("User", UserSchema);
export const Address = m("Address", AddressSchema);
export const Category = m("Category", CategorySchema);
export const Product = m("Product", ProductSchema);
export const StockMovement = m("StockMovement", StockMovementSchema);
export const Cart = m("Cart", CartSchema);
export const Wishlist = m("Wishlist", WishlistSchema);
export const DeliveryZone = m("DeliveryZone", DeliveryZoneSchema);
export const Coupon = m("Coupon", CouponSchema);
export const Order = m("Order", OrderSchema);
export const Payment = m("Payment", PaymentSchema);
/** Running numbers, such as the invoice series of each financial year. */
export const Counter = m("Counter", new Schema({ _id: String, seq: { type: Number, default: 0 } }));
export const WebhookEvent = m("WebhookEvent", WebhookEventSchema);
export const Testimonial = m("Testimonial", TestimonialSchema);
export const Event = m("Event", EventSchema);
export const Enquiry = m("Enquiry", EnquirySchema);
export const Catalogue = m("Catalogue", CatalogueSchema);
export const Notification = m("Notification", NotificationSchema);
export const AdminSettings = m("AdminSettings", AdminSettingsSchema);
export const AuditLog = m("AuditLog", AuditLogSchema);
export const PinLookup = m("PinLookup", PinLookupSchema);

// Customers who asked to be emailed when a sold-out flavour is back.
const StockAlertSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    notifiedAt: Date,
  },
  ts
);
StockAlertSchema.index({ product: 1, email: 1 }, { unique: true });
export const StockAlert = m("StockAlert", StockAlertSchema);

// ---------- Retailers & distributors ----------
export const TRADE_STATUSES = ["pending", "info_requested", "approved", "rejected", "suspended"] as const;
const TradeAccountSchema = new Schema(
  {
    applicationId: { type: String, required: true, unique: true },
    kind: { type: String, enum: ["retailer", "distributor"], required: true, index: true },
    status: { type: String, enum: TRADE_STATUSES, default: "pending", index: true },
    fullName: { type: String, required: true },
    businessName: { type: String, required: true },
    mobile: { type: String, required: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    city: { type: String, required: true },
    area: { type: String, required: true },
    pincode: { type: String, required: true },
    businessType: { type: String, required: true },
    expectedMonthly: { type: String, required: true },
    gst: String,
    address: { type: String, required: true },
    message: String,
    user: { type: Schema.Types.ObjectId, ref: "User", index: true },
    createdLogin: { type: Boolean, default: false }, // we made this login on approval (not an existing shop customer)
    allowPayOnDelivery: { type: Boolean, default: false },
    infoRequest: String, // what we asked the applicant for
    replies: [{ text: String, at: Date }],
    adminNotes: String,
    approvedAt: Date,
    history: [{ status: String, at: Date, by: String, note: String }],
  },
  ts
);
export const TradeAccount = m("TradeAccount", TradeAccountSchema);

/** One retailer's own price for one pack. There is no shared wholesale price list. */
const WholesalePriceSchema = new Schema(
  {
    account: { type: Schema.Types.ObjectId, ref: "TradeAccount", required: true },
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    sku: { type: String, required: true },
    price: { type: Number, required: true, min: 1 },
    by: { type: Schema.Types.ObjectId, ref: "User" },
  },
  ts
);
WholesalePriceSchema.index({ account: 1, product: 1, sku: 1 }, { unique: true });
export const WholesalePrice = m("WholesalePrice", WholesalePriceSchema);

// ---------- Verified-purchase reviews ----------
const ReviewSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    productName: String,
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    user: { type: Schema.Types.ObjectId, ref: "User" },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    text: { type: String, required: true },
    photos: [String],
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
    reviewedAt: Date,
  },
  ts
);
ReviewSchema.index({ order: 1, product: 1 }, { unique: true });
export const Review = m("Review", ReviewSchema);

// ---------- Homepage banners ----------
const BannerSchema = new Schema(
  {
    title: { type: String, required: true },
    text: String,
    image: String,
    mobileImage: String,
    buttonLabel: String,
    buttonLink: String,
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: false },
    startsAt: Date,
    endsAt: Date,
  },
  ts
);
export const Banner = m("Banner", BannerSchema);

// ---------- Uploaded files, kept in the database when Cloudinary is not set up ----------
const MediaSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    type: { type: String, required: true },
    size: Number,
    name: String,
    folder: String,
    by: { type: Schema.Types.ObjectId, ref: "User" },
    data: { type: Buffer, required: true },
  },
  ts
);
export const Media = m("Media", MediaSchema);

export { mongoose };
