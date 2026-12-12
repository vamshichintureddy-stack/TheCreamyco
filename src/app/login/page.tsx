import { Suspense } from "react";
import { AuthShell } from "@/components/AuthShell";
import { LoginForm } from "@/components/AuthForms";
export const metadata = { title: "Sign In", robots: { index: false } };
export default function Page() {
  return <AuthShell mode="login" title="Welcome back." sub="Sign in to track orders, reorder favourites and download invoices."><Suspense><LoginForm /></Suspense></AuthShell>;
}
