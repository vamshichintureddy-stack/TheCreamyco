import { Suspense } from "react";
import { AuthShell } from "@/components/AuthShell";
import { VerifyEmail } from "@/components/AuthForms";
export const metadata = { title: "Verify Email", robots: { index: false } };
export default function Page() {
  return <AuthShell title="Email verification"><Suspense><VerifyEmail /></Suspense></AuthShell>;
}
