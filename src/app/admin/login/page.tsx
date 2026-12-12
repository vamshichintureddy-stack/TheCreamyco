import { Suspense } from "react";
import { AuthShell } from "@/components/AuthShell";
import { LoginForm } from "@/components/AuthForms";
export const metadata = { title: "Admin Sign In", robots: { index: false } };
export default function Page() {
  return <AuthShell admin title="Admin sign in" sub="Authorised staff only."><Suspense><LoginForm admin /></Suspense></AuthShell>;
}
