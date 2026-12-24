import type { Metadata } from "next";
import { MenuBoard } from "@/components/shop/MenuBoard";
import { DeliveryUpdate } from "@/components/home/DeliveryUpdate";
import { getProducts } from "@/lib/queries";
import { getRanges } from "@/lib/ranges";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Buy Ice Cream Online in Hyderabad",
  description: "Order THE CREAMY CO ice cream online in Hyderabad. Classic, dry fruit and natural fruit flavours in 100 ml cups, 1 litre tubs and 4 litre cartons.",
  alternates: { canonical: "/products" },
};

type SP = Promise<Record<string, string | undefined>>;

export default async function ProductsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  // Load the whole menu once; filtering, sizes and search happen instantly in the browser.
  const [{ products }, ranges, { delivery }] = await Promise.all([getProducts({}), getRanges(), getSettings()]);
  return (
    <>
      <MenuBoard ranges={ranges} key={`${sp.category}|${sp.q}|${sp.sort}|${sp.availability}`} products={products} initial={{ category: sp.category, q: sp.q, sort: sp.sort, availability: sp.availability }} />
      <div className="bg-butter text-ink">
        <DeliveryUpdate pricing={delivery.pricing} openTime={delivery.openTime} closeTime={delivery.closeTime} acceptingOrders={delivery.acceptingOrders && !delivery.paused} />
      </div>
    </>
  );
}
