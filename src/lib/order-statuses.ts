// Client-safe copy of the status list (models.ts pulls in mongoose).
export const ORDER_STATUSES = ["Order Placed", "Payment Confirmed", "Order Accepted", "Preparing", "Ready for Dispatch", "Out for Delivery", "Delivered", "Cancelled", "Payment Failed", "Refund Initiated", "Refunded"] as const;
export const MANUAL_STATUSES = ["Order Accepted", "Preparing", "Ready for Dispatch", "Out for Delivery", "Delivered", "Cancelled"] as const;
