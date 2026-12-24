/** An invoice can be downloaded once an order is paid, or while a confirmed pay-on-delivery order is waiting for payment. */
export const INVOICE_STATES = ["cod_pending", "paid", "refund_initiated", "refunded", "partially_refunded"];
export const hasInvoice = (o: { paymentStatus: string; status?: string }) => INVOICE_STATES.includes(o.paymentStatus) && !(o.paymentStatus === "cod_pending" && o.status === "Cancelled");
export const invoiceUrl = (id: string, key?: string) => `/orders/${id}/invoice.pdf${key ? `?k=${encodeURIComponent(key)}` : ""}`;
