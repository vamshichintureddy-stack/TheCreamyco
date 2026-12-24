import { Suspense } from "react";
import { AuthShell } from "@/components/AuthShell";
import { LoginForm } from "@/components/AuthForms";
export const metadata = { title: "Retailer & Distributor Login", robots: { index: false } };
export default function Page() {
  return (
    <AuthShell trade title="Trade sign in." sub="For approved retailers and distributors. See your own prices, place bulk orders and download invoices.">
      <Suspense><LoginForm trade /></Suspense>
    </AuthShell>
  );
}
