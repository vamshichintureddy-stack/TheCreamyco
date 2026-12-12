import type { Metadata } from "next";
import { Suspense } from "react";
import { getSessionUser } from "@/lib/auth";
import { Checkout } from "@/components/shop/Checkout";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await getSessionUser().catch(() => null);
  return (
    <section className="paper min-h-screen pb-28 pt-32 md:pt-36">
      <div className="container-x">
        <Suspense>
          <Checkout user={user ? { name: user.name, email: user.email, mobile: user.mobile } : null} />
        </Suspense>
      </div>
    </section>
  );
}
