"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  productId: string;
  sku: string;
  qty: number;
  name: string;
  variantLabel: string;
  price: number;
  image?: string;
  accent?: string;
  slug: string;
  maxStock: number;
};

type CartState = {
  items: CartItem[];
  open: boolean;
  bump: number;
  setOpen: (v: boolean) => void;
  add: (item: CartItem) => string | null;
  setQty: (sku: string, productId: string, qty: number) => void;
  remove: (sku: string, productId: string) => void;
  replace: (items: CartItem[]) => void;
  clear: () => void;
};

/** Set by SessionSync once we know the visitor is signed in; guests never hit the account APIs. */
export const session = { authed: false };

const sync = (items: CartItem[]) => {
  if (!session.authed) return;
  // Best-effort persistence for signed-in customers; 401 for guests is expected and ignored.
  fetch("/api/cart", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: items.map(({ productId, sku, qty }) => ({ productId, sku, qty })) }),
  }).catch(() => {});
};

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      open: false,
      bump: 0,
      setOpen: (open) => set({ open }),
      add: (item) => {
        const items = [...get().items];
        const i = items.findIndex((x) => x.sku === item.sku && x.productId === item.productId);
        const current = i >= 0 ? items[i].qty : 0;
        const qty = Math.min(current + item.qty, item.maxStock);
        if (qty <= current) return `Only ${item.maxStock} available.`;
        if (i >= 0) items[i] = { ...items[i], ...item, qty };
        else items.push({ ...item, qty });
        set({ items, bump: get().bump + 1 });
        sync(items);
        return qty < current + item.qty ? `Only ${item.maxStock} available — quantity adjusted.` : null;
      },
      setQty: (sku, productId, qty) => {
        const items = get()
          .items.map((x) => (x.sku === sku && x.productId === productId ? { ...x, qty: Math.max(1, Math.min(qty, x.maxStock)) } : x));
        set({ items });
        sync(items);
      },
      remove: (sku, productId) => {
        const items = get().items.filter((x) => !(x.sku === sku && x.productId === productId));
        set({ items });
        sync(items);
      },
      replace: (items) => set({ items }),
      clear: () => {
        set({ items: [] });
        sync([]);
      },
    }),
    { name: "tcc-cart", partialize: (s) => ({ items: s.items }) }
  )
);

type WishState = { ids: string[]; toggle: (id: string) => boolean; set: (ids: string[]) => void };
const syncWish = (ids: string[]) =>
  session.authed &&
  fetch("/api/wishlist", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ products: ids }) }).catch(() => {});

export const useWishlist = create<WishState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => {
        const has = get().ids.includes(id);
        const ids = has ? get().ids.filter((x) => x !== id) : [...get().ids, id];
        set({ ids });
        syncWish(ids);
        return !has;
      },
      set: (ids) => set({ ids }),
    }),
    { name: "tcc-wishlist" }
  )
);

export type DeliveryLocation = {
  pincode: string;
  area: string;
  district: string;
  region: "Hyderabad" | "Telangana";
  distanceKm: number;
  etaLabel: string;
  etaMinutes: number;
  tierLabel: string;
  aiSummary: string;
  detectedAddress?: string;
  lat: number;
  lng: number;
  locationSource: "gps" | "pincode";
  originHub: string;
  originPincode: string;
  outsideHours?: boolean;
  hoursNote?: string;
};

export type DeliveryInfo = {
  serviceable: boolean;
  reason?: string;
  message?: string;
  contacts?: string[];
  detected?: { lat: number; lng: number; place?: string; distanceKm?: number };
  zone?: { code?: string; name: string; etaLabel: string };
  fee?: number;
  freeAbove?: number;
  minOrder?: number;
  location?: DeliveryLocation;
  pricing?: { freeKm: number; perKm: number; gstPercent: number; freeAbove: number; storeName: string };
};

export type RecentPin = {
  pincode: string;
  area: string;
  district: string;
  region: string;
  distanceKm: number;
  etaLabel: string;
};

type LocState = {
  pincode: string;
  result: DeliveryInfo | null;
  lat?: number;
  lng?: number;
  accuracy?: number;
  updatedAt?: number;
  recent: RecentPin[];
  set: (pincode: string, result: DeliveryInfo | null) => void;
  setCoords: (lat?: number, lng?: number, accuracy?: number) => void;
  setTracked: (lat: number, lng: number, result: DeliveryInfo | null, accuracy?: number) => void;
};
/** Remembers the customer's tracked GPS coordinates & delivery status across product → cart → checkout → next order. */
export const useLocation = create<LocState>()(
  persist(
    (set, get) => ({
      pincode: "",
      result: null,
      recent: [],
      set: (pincode, result) => {
        const loc = result?.serviceable ? result.location : undefined;
        const resolvedPin = loc?.pincode || pincode;
        const nextRecent =
          loc && resolvedPin
            ? [
                {
                  pincode: resolvedPin,
                  area: loc.area,
                  district: loc.district,
                  region: loc.region,
                  distanceKm: loc.distanceKm,
                  etaLabel: loc.etaLabel,
                },
                ...get().recent.filter((r) => r.pincode !== resolvedPin),
              ].slice(0, 8)
            : get().recent;
        set({
          pincode: resolvedPin,
          result,
          lat: loc?.lat ?? result?.detected?.lat ?? get().lat,
          lng: loc?.lng ?? result?.detected?.lng ?? get().lng,
          updatedAt: Date.now(),
          recent: nextRecent,
        });
      },
      setCoords: (lat, lng, accuracy) => set({ lat, lng, accuracy, updatedAt: Date.now() }),
      setTracked: (lat, lng, result, accuracy) => {
        const loc = result?.serviceable ? result.location : undefined;
        const resolvedPin = loc?.pincode || "";
        set({
          lat,
          lng,
          accuracy,
          pincode: resolvedPin,
          result,
          updatedAt: Date.now(),
        });
      },
    }),
    { name: "tcc-location" }
  )
);

type Toast = { id: number; text: string; tone?: "ok" | "warn" };
export const useToast = create<{ toasts: Toast[]; push: (text: string, tone?: Toast["tone"]) => void }>()((set, get) => ({
  toasts: [],
  push: (text, tone = "ok") => {
    const id = Date.now() + Math.random();
    set({ toasts: [...get().toasts, { id, text, tone }] });
    setTimeout(() => set({ toasts: get().toasts.filter((t) => t.id !== id) }), 3200);
  },
}));
