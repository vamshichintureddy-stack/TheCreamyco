import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/policies/privacy" } };

export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy">
      <p>This policy explains what personal data THE CREAMY CO collects, why, and the choices you have, in line with applicable Indian law including the Digital Personal Data Protection Act, 2023.</p>
      <h2>What we collect</h2>
      <ul>
        <li><b>Account details:</b> name, mobile number, email and a securely hashed password.</li>
        <li><b>Order details:</b> delivery addresses, items ordered, order and payment status, delivery instructions.</li>
        <li><b>Payment references:</b> Razorpay order and payment IDs. We never receive or store card numbers, CVV, UPI PIN or net-banking credentials.</li>
        <li><b>Enquiries:</b> details you submit through our contact, catering and wholesale forms.</li>
        <li><b>Technical data:</b> basic logs (such as IP address) for security, fraud prevention and rate limiting.</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To create and manage your account and process, deliver and support your orders.</li>
        <li>To send order confirmations, receipts and status updates by email, and by WhatsApp only if you opt in.</li>
        <li>To respond to enquiries and provide customer support.</li>
        <li>To keep the website secure and comply with legal obligations (including tax records).</li>
      </ul>
      <h2>Who we share it with</h2>
      <p>Only with service providers needed to run our business — payment processing (Razorpay), messaging (WhatsApp Business), email delivery, hosting, database and media storage — and with delivery personnel to the extent needed to deliver your order. We do not sell your data.</p>
      <h2>Cookies</h2>
      <p>We use an essential, secure session cookie to keep you signed in and local browser storage to remember your cart and wishlist. We do not use advertising cookies.</p>
      <h2>Retention</h2>
      <p>We keep order and payment records for as long as required by tax and accounting law, and account data while your account is active.</p>
      <h2>Your rights</h2>
      <p>You can access and update your details from your account, withdraw consent for WhatsApp updates, and ask us to correct or delete your data (subject to records we must keep by law) by emailing us.</p>
      <h2>Security</h2>
      <p>Passwords are hashed, connections are encrypted (HTTPS), and access to customer data is restricted to authorised staff.</p>
    </LegalPage>
  );
}
