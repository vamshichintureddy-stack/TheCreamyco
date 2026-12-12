import { AuthShell } from "@/components/AuthShell";
import { ForgotForm } from "@/components/AuthForms";
export const metadata = { title: "Forgot Password", robots: { index: false } };
export default function Page() {
  return <AuthShell title="Forgot password" sub="We'll email you a link to choose a new one."><ForgotForm /></AuthShell>;
}
