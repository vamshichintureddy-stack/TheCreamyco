import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { SITE } from "@/lib/site";
import { getSettings } from "@/lib/settings";
export const metadata: Metadata = { title: "Shipping & Delivery Policy", alternates: { canonical: "/policies/shipping-delivery" } };

export const revalidate = 300;

export default async function Shipping() {
  const p = (await getSettings()).delivery.pricing;
  return (
    <LegalPage title="Shipping & Delivery Policy">
      <h2>Where we deliver</h2>
      <ul>
        <li><b>Hyderabad &amp; Telangana:</b> dispatched from our Bahadurpally, Hyderabad (500043) hub using your tracked GPS coordinates (latitude &amp; longitude) with distance-based estimates: <b>1–30 km: 30 mins</b>, <b>30–80 km: 1 hour</b>, <b>80–150 km: 1 hr 40 mins</b>, <b>150+ km: 2:00 hours+</b>.</li>
        <li><b>Outside Telangana:</b> we currently do not deliver. For urgent requirements, contact {SITE.phone} or {SITE.phone2} and we'll explore possible alternatives.</li>
      </ul>
      <p>Your current location is checked before payment. If we can't deliver to it, checkout won't proceed.</p>
      <h2>Delivery estimates</h2>
      <p>Times are estimates from order confirmation and depend on order acceptance, stock, operating hours, traffic, weather and delivery capacity. We'll keep you updated as your order moves through "Preparing", "Out for Delivery" and "Delivered".</p>
      <h2>Charges</h2>
      {p.enabled ? (
        <>
          <p>Delivery is charged by road distance from our {p.storeName} store:</p>
          <ul>
            <li><b>Up to {p.freeKm} km:</b> free delivery.</li>
            <li><b>Beyond {p.freeKm} km:</b> ₹{p.perKm} for each extra km (part of a km counts as a full km){p.maxFee ? `, up to ₹${p.maxFee}` : ""}.</li>
            {!!p.freeAbove && <li><b>Orders above ₹{p.freeAbove}:</b> free delivery at any distance we serve.</li>}
            {!!p.handlingFee && <li><b>{p.handlingLabel}:</b> ₹{p.handlingFee} per order.</li>}
            {!!p.gstPercent && <li><b>GST:</b> {p.gstPercent}% is added to the delivery{p.handlingFee ? " and handling" : ""} fee. Item prices already include GST.</li>}
          </ul>
          <p>The exact distance and every charge are shown at checkout before you pay. Some areas may have a minimum order value.</p>
        </>
      ) : (
        <p>Delivery charges, any minimum order value and any free-delivery threshold depend on your zone and are shown at checkout before you pay.</p>
      )}
      <h2>Operating hours & pauses</h2>
      <p>We accept delivery orders during our operating hours. We may pause deliveries temporarily (for example, due to weather or high demand); the website will tell you when this happens.</p>
      <h2>Receiving your order</h2>
      <ul>
        <li>Please make sure someone is available at the address and the phone number is reachable.</li>
        <li>Store ice cream in a freezer immediately on arrival.</li>
        <li>If we can't reach you at delivery, we'll try to contact you; repeated failed attempts may lead to cancellation without refund because the product cannot be resold.</li>
      </ul>
    </LegalPage>
  );
}
