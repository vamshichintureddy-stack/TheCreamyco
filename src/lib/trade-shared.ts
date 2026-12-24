// Client-safe pieces shared by the trade forms, the retailer portal and the admin.
export const BUSINESS_TYPES = ["Retail store", "Supermarket", "Ice cream parlour", "Restaurant", "Café", "Hotel", "Caterer / events", "Bakery / sweet shop", "Distributor / wholesaler", "Institution / canteen", "Other"] as const;
export const MONTHLY_VOLUMES = ["Under 25 cartons (4 L)", "25 to 100 cartons", "100 to 250 cartons", "250 to 500 cartons", "More than 500 cartons", "Not sure yet"] as const;
export const STATUS_LABEL: Record<string, string> = {
  pending: "Under review",
  info_requested: "We need a little more information",
  approved: "Approved",
  rejected: "Not approved",
  suspended: "On hold",
};
export type TradeKind = "retailer" | "distributor";
export type TradeItem = {
  productId: string;
  sku: string;
  name: string;
  slug: string;
  range?: string;
  accent?: string;
  description?: string;
  size: string;
  label: string;
  image: string;
  /** This account's own price. Missing = "Request price". */
  price?: number;
  /** The normal shop price anyone can buy at. */
  retail?: number;
  stock: number;
  lowStockThreshold: number;
};
