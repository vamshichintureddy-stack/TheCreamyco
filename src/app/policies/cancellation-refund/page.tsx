import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
export const metadata: Metadata = { title: "Cancellation & Refund Policy", alternates: { canonical: "/policies/cancellation-refund" } };

export default function Refund() {
  return (
    <LegalPage title="Cancellation & Refund Policy">
      <p>Ice cream is a frozen, perishable product, so our cancellation and refund rules are designed around food safety.</p>
      <h2>Cancelling an order</h2>
      <ul>
        <li><b>Before we start preparing:</b> you can cancel from <i>My Account → Orders</i> while the order shows "Order Placed" or "Payment Confirmed". A full refund is issued automatically.</li>
        <li><b>After preparation starts</b> ("Order Accepted", "Preparing" or later): online cancellation is not available. Please call us — we'll help where we can.</li>
        <li><b>Orders we cancel</b> (for stock, capacity, area or operating-hour reasons) are refunded in full.</li>
      </ul>
      <h2>Returns</h2>
      <p>For food-safety reasons, we cannot accept returns of delivered ice cream.</p>
      <h2>Damaged, wrong or missing items</h2>
      <p>If your order arrives damaged, melted, incorrect or incomplete, contact us within 2 hours of delivery with your order number and a photo. After verification we'll offer a replacement or a refund for the affected items.</p>
      <h2>Failed or duplicate payments</h2>
      <p>If money is debited but your order isn't confirmed, or you're charged twice, any captured amount is refunded to the original payment method once verified.</p>
      <h2>Refund timelines</h2>
      <p>Refunds are initiated through Razorpay to the original payment method. Once initiated, banks usually credit them within 5–7 working days (UPI is often faster). You'll see the status in your account and receive an update by email.</p>
    </LegalPage>
  );
}
