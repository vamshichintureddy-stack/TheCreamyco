# THE CREAMY CO. — Website & E-commerce Platform

Premium ice cream website, online shop, delivery management and admin dashboard for THE CREAMY CO., Hyderabad.

**Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Framer Motion · React Three Fiber (3D hero) · MongoDB Atlas + Mongoose · Razorpay · WhatsApp Business Cloud API · Resend (email) · Cloudinary (media) · Vercel

---

## 1. Run it locally

```bash
npm install
cp .env.example .env.local      # then fill in values (see checklist below)
npm run seed                    # delivery zones, settings, SAMPLE products
npm run create-admin -- --email Thecremyco@gmail.com --name "VAMSHI REDDY" --mobile 6309312041 --role super_admin
npm run dev                     # http://localhost:3000
```

Admin panel: `http://localhost:3000/admin` (sign in with the account created above).

> **MongoDB Atlas network access:** in Atlas → *Network Access*, allow your current IP for local work, and `0.0.0.0/0` for Vercel (Vercel uses dynamic IPs). Keep a strong database password.

---

## 2. What's included

| Area | Where |
|---|---|
| Homepage (3D hero, flavours, collections, manufacturing, wholesale, catering, gallery, testimonials, contact) | `src/app/page.tsx` |
| About, Products, Product detail, Pricing, Manufacturing, Catering, Wholesale, Gallery, Contact, FAQ | `src/app/*` |
| Policies: Terms, Privacy, Cancellation & Refund, Shipping & Delivery | `src/app/policies/*` |
| Cart, wishlist, 4-step checkout, order tracking, invoices | `src/app/cart`, `checkout`, `orders`, `account` |
| Sign up / sign in / forgot & reset password / email verification / WhatsApp OTP | `src/app/login` etc., `src/app/api/auth/*` |
| Delivery zones + server-side PIN validation | `src/lib/delivery.ts` |
| Razorpay orders, signature verification, webhooks, refunds | `src/lib/razorpay.ts`, `src/lib/orders.ts`, `src/app/api/payments/*` |
| WhatsApp + email notifications with logs & retries | `src/lib/notify.ts` |
| Admin: overview & charts, orders, products, inventory, delivery, discounts, enquiries, gallery/events, where we served, testimonials, catalogues, customers, notification log, settings | `src/app/admin/(panel)/*` |

**Roles:** `super_admin`, `admin`, `order_manager`, `content_manager` — see `PERMISSIONS` in `src/lib/auth.ts`. There is no public admin sign-up; staff accounts are created only with `npm run create-admin`.

---

## 3. Honest-content rules built in

- The 8 seeded flavours are **samples**: they show a "Sample" badge and **cannot be ordered**. Replace them in *Admin → Products* (untick "Sample listing" on real products).
- Ingredients/allergens show "To be published by THE CREAMY CO." until you enter verified details.
- Testimonials appear only when **approved + published**. The section is hidden when there are none.
- Gallery, "Where We Have Served" and facility photos only show what you upload.
- Founder, journey and milestones are marked as "to be added". Nothing is invented.
- FSSAI and GST numbers appear in the footer and invoices **only** once set as environment variables.

**The logo:** no logo file was supplied, so `public/brand/logo.svg` and `src/app/icon.svg` are **placeholders**. Replace both files with the official logo (same filenames). Keep a transparent background.

---

## 4. Payments (Razorpay)

Flow: checkout → server checks products, stock and delivery and works out the amount → pending order → Razorpay order (secret key, server only) → Razorpay Checkout → `/api/payments/verify` (signature **and** a payment fetch from Razorpay) → webhook confirms independently → order marked paid once (idempotent) → stock deducted → notifications.

1. Put your **test** keys in `.env.local`: `RAZORPAY_KEY_ID=rzp_test_…`, `RAZORPAY_KEY_SECRET=…`
2. Razorpay Dashboard → *Settings → Webhooks* → add `https://YOUR-DOMAIN/api/payments/webhook`
   - Events: `payment.captured`, `payment.failed`, `order.paid`, `refund.processed`
   - Copy the webhook secret into `RAZORPAY_WEBHOOK_SECRET`
3. Turn on **auto-capture** in Razorpay (Settings → Payment capture).
4. **Going live:** after merchant KYC, switch to `rzp_live_…` keys **and** set `PAYMENTS_LIVE_ENABLED=true`. Live keys are refused until that flag is set.

Until keys are set, checkout clearly says online payments aren't configured. It never shows a fake success.

---

## 5. WhatsApp Business (Cloud API)

Set `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_BUSINESS_ACCOUNT_ID`. Create and get approval for these templates in Meta Business Manager (language `en`):

**`creamy_admin_new_order`** (Utility). Body has 12 variables:
```
THE CREAMY CO. — NEW PAID ORDER
Order: {{1}}
Customer: {{2}} ({{3}})
Items: {{4}}
Subtotal: {{5}} | Delivery: {{6}} | Total paid: {{7}}
Payment ref: {{8}}
Address: {{9}} — PIN {{10}}
Estimate: {{11}}
Time: {{12}}
```

**`creamy_order_status`** (Utility): `Hi {{1}}, your THE CREAMY CO. order {{2}} is now: {{3}}.`

**`creamy_otp`** (Authentication, with a copy-code button): the standard authentication template, `{{1}}` = code.

Admin numbers come from `ADMIN_WHATSAPP_NUMBERS` (default `916309312041,917661877813`). For delivery receipts, set the Meta webhook to `https://YOUR-DOMAIN/api/whatsapp/webhook` with `WHATSAPP_WEBHOOK_VERIFY_TOKEN` (and `WHATSAPP_APP_SECRET` for signature checks). The log shows **sent** (accepted) separately from **delivered/read** (confirmed by WhatsApp).

## 6. Email (Resend)

Create an account at resend.com, verify your sending domain, then set `EMAIL_PROVIDER_API_KEY` and `EMAIL_FROM` (e.g. `THE CREAMY CO. <orders@yourdomain.in>`). Admin alerts go to `ADMIN_NOTIFY_EMAIL`. A Gmail address can't be used as the *from* address. Use a domain you own.

## 7. Media (Cloudinary)

Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`. Admin uploads go straight to Cloudinary with a server-signed request. Until it's configured, you can paste image URLs instead.

---

## 8. Deploy to Vercel

1. Push this folder to a **private** GitHub repo (`.env.local` is git-ignored. Never commit it).
2. vercel.com → *New Project* → import the repo (framework: Next.js).
3. Add every variable from the checklist below under *Settings → Environment Variables*. Set `NEXT_PUBLIC_SITE_URL` to your real domain.
4. Deploy, then add your custom domain.
5. Run `npm run seed` and `npm run create-admin` once from your computer against the production `MONGODB_URI`.
6. Set the Razorpay and WhatsApp webhooks to the production URLs.
7. `vercel.json` schedules `/api/cron/retry-notifications` once a day (the Hobby plan limit). On Vercel Pro you can change it to every 15 minutes (`*/15 * * * *`). Set `CRON_SECRET`.

### Environment variable checklist

| Variable | Required | Notes |
|---|---|---|
| `MONGODB_URI` | ✅ | Atlas connection string |
| `MONGODB_DB` | – | defaults to `thecreamyco` |
| `NEXTAUTH_SECRET` | ✅ | 32+ random chars — `openssl rand -base64 48` |
| `NEXT_PUBLIC_SITE_URL` | ✅ | `https://your-domain` |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | ✅ for payments | test keys first |
| `RAZORPAY_WEBHOOK_SECRET` | ✅ for payments | from the webhook setup |
| `PAYMENTS_LIVE_ENABLED` | live only | `true` after merchant verification |
| `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_BUSINESS_ACCOUNT_ID` | for WhatsApp | permanent system-user token |
| `WHATSAPP_TEMPLATE_*`, `WHATSAPP_TEMPLATE_LANG` | for WhatsApp | template names above |
| `WHATSAPP_WEBHOOK_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET` | optional | delivery receipts |
| `ADMIN_WHATSAPP_NUMBERS`, `ADMIN_NOTIFY_EMAIL` | ✅ | admin alert recipients |
| `EMAIL_PROVIDER_API_KEY`, `EMAIL_FROM` | for email | Resend |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | for uploads | |
| `FSSAI_LICENSE_NUMBER`, `GST_NUMBER` | when available | shown on footer & invoices |
| `CRON_SECRET` | ✅ on Vercel | protects the retry job |

---

## 9. First-day admin checklist

1. **Delivery → zones:** Zone A (Hyderabad) is seeded with only `500072`. Add every Hyderabad PIN you serve. Zone B (Telangana) starts empty. Enable only the locations you actually deliver to. Set fees, minimum order and operating hours.
2. **Products:** add real products, sizes, prices and stock. Archive or edit the samples.
3. **Settings:** social links (icons appear only once set), notification toggles, GST %.
4. **Catalogues:** upload PDFs to enable the download buttons.
5. **Gallery / Where We Served / Testimonials:** add genuine content only.
6. Place a test order with Razorpay **test** keys. Check the order, stock deduction, notification log and refund.

## 10. Before launch, please review

- **Policies** (`src/app/policies/*`) are sensible drafts for a perishable-food business: a 2-hour window to report damaged items, no returns of delivered ice cream, online cancellation before preparation, and 5–7 working days for refunds. Have them reviewed by a legal professional and adjust the numbers to your actual policy.
- **Delivery times** of 40 minutes and 2 hours are shown as *estimates* everywhere, with the conditions you specified.
- Rate limiting is in-memory per server instance. For strict limits across instances, use Upstash Redis.
