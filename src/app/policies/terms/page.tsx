import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
export const metadata: Metadata = { title: "Terms & Conditions", alternates: { canonical: "/policies/terms" } };

export default function Terms() {
  return (
    <LegalPage title="Terms & Conditions">
      <p>These terms govern your use of this website and any purchase you make from THE CREAMY CO ("we", "us"). By placing an order you agree to them.</p>
      <h2>1. Eligibility & accounts</h2>
      <p>You must provide accurate name, mobile number, email and delivery details. You are responsible for keeping your password confidential and for activity under your account.</p>
      <h2>2. Products & prices</h2>
      <ul>
        <li>All prices are in Indian Rupees (₹) and are inclusive of applicable taxes unless stated otherwise.</li>
        <li>Product images and illustrations are for representation; actual packaging may vary.</li>
        <li>Ingredient and allergen information is shown as provided by us. If you have an allergy, contact us before ordering.</li>
        <li>We may change prices or withdraw products at any time; the price charged is the price shown at checkout when you pay.</li>
      </ul>
      <h2>3. Orders</h2>
      <ul>
        <li>An order is confirmed only after your payment is verified. You'll see the confirmation on screen and receive it by email (and WhatsApp if you opted in).</li>
        <li>Order quantities are limited to available stock. If an item becomes unavailable after payment, we will contact you and refund the amount for that item.</li>
        <li>We may decline or cancel orders that we cannot fulfil, including for stock, operating-hour, capacity, address or pricing errors. Any amount paid for a cancelled order is refunded.</li>
      </ul>
      <h2>4. Delivery</h2>
      <p>Delivery is available only to serviceable PIN codes, within our operating hours. Delivery times are estimates. See our Shipping & Delivery Policy for details.</p>
      <h2>5. Payments</h2>
      <p>Payments are processed securely by Razorpay. We do not store your card, UPI PIN or banking credentials. Your bank or payment provider's terms also apply.</p>
      <h2>6. Cancellations & refunds</h2>
      <p>Governed by our Cancellation & Refund Policy.</p>
      <h2>7. Acceptable use</h2>
      <p>You agree not to misuse the website, attempt unauthorised access, submit false orders or enquiries, or interfere with its operation.</p>
      <h2>8. Intellectual property</h2>
      <p>THE CREAMY CO name, logo, content and design on this site belong to us and may not be used without permission.</p>
      <h2>9. Liability</h2>
      <p>To the extent permitted by law, our liability for any order is limited to the amount you paid for it. Nothing in these terms limits rights you have under the Consumer Protection Act, 2019.</p>
      <h2>10. Governing law</h2>
      <p>These terms are governed by the laws of India. Courts in Hyderabad, Telangana have jurisdiction.</p>
    </LegalPage>
  );
}
