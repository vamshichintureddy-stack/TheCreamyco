import type { Metadata } from "next";
import { MenuBoard } from "@/components/shop/MenuBoard";
import { getProducts } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Shop Ice Cream",
  description: "Shop THE CREAMY CO ice cream — Classic, Dry Fruits, and Natural Fruits ranges in 100 ml Cups, 1 Litre Family Packs, and 4 Litres Bulk Packs.",
  alternates: { canonical: "/products" },
};

type SP = Promise<Record<string, string | undefined>>;

export default async function ProductsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  // Load the whole menu once; filtering, sizes and search happen instantly in the browser.
  const { products } = await getProducts({});
  return <MenuBoard key={`${sp.category}|${sp.q}|${sp.sort}|${sp.availability}`} products={products} initial={{ category: sp.category, q: sp.q, sort: sp.sort, availability: sp.availability }} />;
}
