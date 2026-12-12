import { Suspense } from "react";
import { AuthShell } from "@/components/AuthShell";
import { ResetForm } from "@/components/AuthForms";
export const metadata = { title: "Reset Password", robots: { index: false } };
export default function Page() {
  return <AuthShell title="Choose a new password"><Suspense><ResetForm /></Suspense></AuthShell>;
}
