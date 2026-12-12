import { AuthShell } from "@/components/AuthShell";
import { RegisterForm } from "@/components/AuthForms";
export const metadata = { title: "Create Account", robots: { index: false } };
export default function Page() {
  return <AuthShell mode="register" title="Create your account" sub="Save addresses, track orders and reorder favourites."><RegisterForm /></AuthShell>;
}
