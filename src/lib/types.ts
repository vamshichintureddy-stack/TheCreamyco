export type Variant = {
  _id?: string;
  sku: string;
  label: string;
  size?: string;
  packaging?: string;
  price: number;
  mrp?: number;
  stock: number;
  lowStockThreshold?: number;
  active?: boolean;
  image?: string;
  wholesale?: boolean;
};

export type ProductDTO = {
  _id: string;
  name: string;
  slug: string;
  flavour?: string;
  category?: string;
  shortDescription?: string;
  description?: string;
  images: string[];
  accent?: string;
  variants: Variant[];
  ingredients?: string;
  allergens?: string;
  storage?: string;
  featured?: boolean;
  isPlaceholder?: boolean;
  status?: string;
  soldCount?: number;
  createdAt?: string;
};
