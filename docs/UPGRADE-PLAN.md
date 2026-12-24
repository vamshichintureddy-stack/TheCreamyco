# THE CREAMY CO: upgrade plan (December 2026)

## What is there today

| | |
|---|---|
| Framework | Next.js 15 (App Router), React 19, Tailwind 4 |
| Database | MongoDB Atlas, database `thecreamyco` (live data) |
| Payments | Razorpay, with server-side signature checks and a webhook |
| Hosting | Vercel, deployed from the `main` branch on GitHub |
| Email / WhatsApp | Resend (test sender), WhatsApp Cloud API (not connected) |

**Working and kept as it is:** shop, cart, coupons, distance-based delivery charges, checkout (online and cash on delivery),
customer accounts and addresses, order tracking, GST invoices, stock control, refunds, catering, gallery, policies, page addresses
and existing search listings.

**Problems found**

1. Photo and PDF uploads in the admin don't work, because Cloudinary was never connected.
2. The enquiry form shows an error when the outside form service fails, even though the enquiry was saved.
3. The 4 L pack has one public price for everybody. There is no way to give a retailer their own price.
4. "Become a distributor" is only an enquiry form: no application number, approval or login.
5. The order export uses UTC days, so late-evening orders land on the wrong date.
6. Reviews are typed in by the admin. Customers can't leave one.
7. Admin actions are recorded, but there is no page to read the record.
8. The Razorpay webhook secret is empty in the local settings file, so webhooks would be refused if the live site is the same.
9. The manufacturing page still has a "camera's on its way in" placeholder.

## Phases

1. **Design and homepage.** Chocolate, cream and champagne gold; new homepage in the order given in the brief.
2. **Trade accounts.** Applications with an ID, admin approval, separate login, individual prices, 4 L bulk orders, reorder, invoices.
3. **Selling tools.** WhatsApp messages with product details, verified-purchase reviews, homepage banners, uploads that work without Cloudinary.
4. **Admin.** New dashboard figures, payments, audit log, Excel and CSV exports, flavour ranges, database backup.
5. **Company profile and search.** PDF made from live data, manufacturing page, structured data, Analytics and Search Console settings.
6. **Testing.** Every flow against a separate test database, on phone and desktop sizes.

## Rules followed

- The live database, live Razorpay keys and real email are not used in testing.
- New fields are optional, so existing products, orders and customers keep working with no migration.
- Nothing is invented: prices, reviews, licences and factory photos come from the owner or stay hidden.
