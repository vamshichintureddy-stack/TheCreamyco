// Public registration numbers, shown in the footer, on the About page and on invoices.
// The env vars still win, so a renewal can be switched without a code change.
export const COMPLIANCE = {
  fssai: process.env.FSSAI_LICENSE_NUMBER || "23626052000912",
  fssaiValidTill: "10 Dec 2028",
  gst: process.env.GST_NUMBER || "36CCSPV5580J1ZL",
  gstSince: "1 Dec 2026",
  legalName: "Chinnapapaiah Gari Vamshi",
  tradeName: "THE CREAMY CO",
};
