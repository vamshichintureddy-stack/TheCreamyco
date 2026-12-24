"use client";

declare global {
  interface Window { Razorpay?: new (o: Record<string, unknown>) => { open: () => void; on: (e: string, cb: (r: { error?: { description?: string } }) => void) => void } }
}

function loadRazorpay() {
  return new Promise<boolean>((res) => {
    if (window.Razorpay) return res(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => res(true);
    s.onerror = () => res(false);
    document.body.appendChild(s);
  });
}

export type PlacedOrder = { orderId: string; orderNo: string; accessKey: string; cod?: boolean; razorpay?: { key: string; orderId: string; amount: number }; prefill?: Record<string, string> };

/** Opens Razorpay for a placed order. The payment only counts once the server has verified it. */
export async function openPayment(j: PlacedOrder, on: { note: (t: string) => void; closed: () => void; done: (url: string) => void }) {
  if (!(await loadRazorpay())) throw new Error("Couldn't load the secure payment window. Check your connection and try again.");
  const orderUrl = `/orders/${j.orderId}?k=${j.accessKey}`;
  const post = (url: string, b: unknown) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) });
  const rz = new window.Razorpay!({
    key: j.razorpay!.key,
    amount: j.razorpay!.amount,
    currency: "INR",
    order_id: j.razorpay!.orderId,
    name: "THE CREAMY CO",
    image: `${window.location.origin}/brand/logo.png`,
    description: `Order ${j.orderNo}`,
    prefill: j.prefill,
    notes: { orderNo: j.orderNo },
    theme: { color: "#3a1285" },
    handler: async (resp: Record<string, string>) => {
      on.note("Confirming your payment…");
      const ok = await post("/api/payments/verify", resp).then((v) => v.ok).catch(() => false);
      on.done(orderUrl + (ok ? "" : "&verify=pending"));
    },
    modal: { ondismiss: on.closed },
  });
  rz.on("payment.failed", (resp) => {
    on.note(resp.error?.description || "Payment failed. No money has been taken for this attempt. Please try again.");
    post("/api/payments/failed", { razorpay_order_id: j.razorpay!.orderId, reason: resp.error?.description }).catch(() => {});
  });
  rz.open();
}
