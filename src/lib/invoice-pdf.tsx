import "server-only";
import path from "path";
import fs from "fs";
import { Document, Font, Image, Page, Path, StyleSheet, Svg, Text, View, renderToBuffer } from "@react-pdf/renderer";
import QRCode from "qrcode";
import type { OrderDoc } from "@/components/OrderView";
import type { PublicSettings } from "./settings";
import { INVOICE_DEFAULTS, type InvoiceDetails } from "./invoice";
import { isBulk, isFamily } from "./cup-photos";
import { deliveryBillLines } from "./delivery-fee";

const root = process.cwd();
const font = (family: string, file: string) => path.join(root, "node_modules/@fontsource", family, "files", `${file}-normal.woff`);
const img = (n: string) => ({ data: fs.readFileSync(path.join(root, "public/images/pdf", n)), format: "png" as const });
let ready = false;
function fonts() {
  if (ready) return;
  const w = [500, 600, 700];
  Font.register({ family: "Inter", fonts: w.map((n) => ({ src: font("inter", `inter-latin-${n}`), fontWeight: n })) });
  // Holds the rupee sign; the last two cover names typed in Telugu or Hindi.
  Font.register({ family: "InterExt", fonts: w.map((n) => ({ src: font("inter", `inter-latin-ext-${n}`), fontWeight: n })) });
  Font.register({ family: "Telugu", src: font("noto-sans-telugu", "noto-sans-telugu-telugu-600") });
  Font.register({ family: "Hindi", src: font("noto-sans-devanagari", "noto-sans-devanagari-devanagari-600") });
  Font.register({ family: "Montserrat", src: font("montserrat", "montserrat-latin-800") });
  Font.registerHyphenationCallback((x) => [x]);
  ready = true;
}

/* ---------- words and numbers ---------- */
const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const two = (n: number) => (n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ""}`);
const three = (n: number) => [n >= 100 ? `${ONES[Math.floor(n / 100)]} Hundred` : "", n % 100 ? two(n % 100) : ""].filter(Boolean).join(" ");
function words(n: number): string {
  if (!n) return "Zero";
  const part = (v: number, unit: string, say = two) => (v ? `${say(v)} ${unit}`.trim() : "");
  return [part(Math.floor(n / 1e7), "Crore", words), part(Math.floor((n % 1e7) / 1e5), "Lakh"), part(Math.floor((n % 1e5) / 1e3), "Thousand"), part(n % 1e3, "", three)].filter(Boolean).join(" ");
}
const inWords = (x: number) => {
  const paise = Math.round(x * 100);
  return `${words(Math.floor(paise / 100))} Rupees${paise % 100 ? ` and ${two(paise % 100)} Paise` : ""} Only`;
};
const rs = (n: number) => `₹${new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n || 0)}`;
const day = (d: string) => new Date(d).toLocaleDateString("en-US", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric" });
const pct = (n: number) => String(Math.round(n * 100) / 100);
const packName = (label = "") => (isBulk(label) ? "4\u00a0Litre\u00a0box" : isFamily(label) ? "1\u00a0Litre\u00a0tub" : /100\s*ml|^cup$/i.test(label.trim()) ? "100\u00a0ml\u00a0cup" : label);
const STATE_CODES: Record<string, string> = { telangana: "36", "andhra pradesh": "37", karnataka: "29", maharashtra: "27", "tamil nadu": "33" };
const withCode = (state: string) => { const c = STATE_CODES[state.trim().toLowerCase()]; return c ? `${state} (${c})` : state; };

export const invoiceNumber = (o: OrderDoc) => o.invoiceNo || `INV-${o.orderNo}`;
export const invoiceFile = (o: OrderDoc) =>
  `Invoice-${invoiceNumber(o)}-${o.trade?.businessName || o.customer?.name || ""}`.replace(/[^A-Za-z0-9-]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 90) + ".pdf";

const NAVY = "#1b223f", GREEN = "#7ab51d", LIME = "#9bd02f", ROW = "#f3f5fa";
const STATUS: Record<string, [string, string]> = { cod_pending: ["Pending", "#d98300"], paid: ["Paid", "#4f8a10"], refund_initiated: ["Refund started", "#64748b"], refunded: ["Refunded", "#64748b"], partially_refunded: ["Partly refunded", "#64748b"] };

const s = StyleSheet.create({
  page: { fontFamily: ["Inter", "InterExt", "Telugu", "Hindi"], fontWeight: 600, fontSize: 9, color: NAVY, paddingTop: 24, paddingBottom: 56 },
  abs: { position: "absolute" },
  b: { fontWeight: 700 },
  h: { fontWeight: 700, fontSize: 10.5, color: GREEN },
  small: { fontSize: 7.4 },
  row: { flexDirection: "row" },
  cell: { justifyContent: "center", alignItems: "center", marginLeft: 2.5 },
  sum: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 9, marginBottom: 6.4 },
  foot: { position: "absolute", left: 0, right: 0, bottom: 0, height: 43.5, backgroundColor: NAVY, color: "#fff", fontSize: 8.2 },
});

const ICONS = {
  phone: "M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.5-1 1-1h3.500c.6 0 1 .4 1 1 0 1.300.2 2.500.6 3.600.1.300 0 .700-.200 1z",
  mail: "M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5z",
  pin: "M12 2a7 7 0 0 0-7 7c0 5.200 7 13 7 13s7-7.800 7-13a7 7 0 0 0-7-7zm0 9.500a2.500 2.500 0 1 1 0-5 2.500 2.500 0 0 1 0 5z",
};
const FootItem = ({ x, icon, children }: { x: number; icon: keyof typeof ICONS; children: string }) => (
  <>
    <View style={[s.abs, { left: x, top: 14.5, width: 14, height: 14, borderRadius: 3, backgroundColor: GREEN, transform: "rotate(45deg)" }]} />
    <Svg viewBox="0 0 24 24" style={[s.abs, { left: x + 2.5, top: 17, width: 9, height: 9 }]}><Path d={ICONS[icon]} fill="#fff" /></Svg>
    <Text style={[s.abs, { left: x + 26, top: 16.8 }]}>{children}</Text>
  </>
);

const HEAD = [["NO.", 46], ["PRODUCT DESCRIPTION", 272], ["PRICE", 74], ["QTY.", 71], ["TOTAL", 80]] as const;

/** One invoice, laid out like the owner's sample. `about` holds each product's short description by id. */
export async function invoicePdf(o: OrderDoc, st: PublicSettings, d: InvoiceDetails, about: Record<string, string>) {
  fonts();
  const a = o.address ?? {};
  const waiting = o.paymentStatus === "cod_pending";
  const trade = o.trade?.businessName;
  const issued = o.paymentMethod === "cod" && o.invoiceNo ? o.createdAt : o.paidAt || o.createdAt;
  const state = (a.state as string) || "Telangana";
  const phone = st.company.phone.replace(/\D/g, "").slice(-10);
  const [status, statusColor] = STATUS[o.paymentStatus] ?? STATUS.paid;

  // Item prices already include GST, so the taxable amount is whatever is left after taking every tax out.
  const tax = o.tax || 0, deliveryGst = o.deliveryGst || 0;
  const taxable = o.total - tax - deliveryGst;
  const goodsBase = o.subtotal - (o.discount || 0) + (o.charges?.distanceKm === undefined ? o.deliveryFee || 0 : 0) - tax;
  const rate = tax && goodsBase > 0 ? Math.round((tax / goodsBase) * 200) / 2 : 0;
  const split = (label: string, r: number, amount: number): [string, string][] => [[`CGST${label} (${pct(r / 2)}%):`, rs(amount / 2)], [`SGST${label} (${pct(r / 2)}%):`, rs(amount / 2)]];
  const lines: [string, string][] = [
    [tax ? "Subtotal (incl. GST):" : "Subtotal:", rs(o.subtotal)],
    [o.couponCode ? `Discount (${o.couponCode}):` : "Discount:", rs(o.discount || 0)],
    ...deliveryBillLines(o).filter((l) => l.key !== "gst").map((l): [string, string] => [`${l.label}:`, l.free ? "Free" : rs(l.amount)]),
    ["Taxable Amount:", rs(taxable)],
    ...(tax ? split("", rate, tax) : ([["GST (0%):", rs(0)]] as [string, string][])),
    ...(deliveryGst ? split(" on delivery", o.charges?.gstPercent ?? 0, deliveryGst) : []),
  ];

  const pay: [string, string][] = waiting
    ? [["Bank Name:", d.bankName], ["Account Name:", d.accountName], ["Account No:", d.accountNo], ["Branch:", d.branch], ["IFSC Code:", d.ifsc], ["UPI ID:", d.upi]]
    : [["Paid By:", o.paymentMethod === "cod" ? "Cash / UPI on delivery" : "Online payment (Razorpay)"], ...(o.paidAt ? [["Paid On:", day(o.paidAt)] as [string, string]] : []), ...(o.razorpayPaymentId ? [["Payment Ref:", o.razorpayPaymentId] as [string, string]] : [])];
  pay.push(["Order No:", o.orderNo]);
  const qr = !waiting ? null : d.upi === INVOICE_DEFAULTS.upi ? img("invoice-qr.png") : await QRCode.toDataURL(`upi://pay?pa=${encodeURIComponent(d.upi)}&pn=${encodeURIComponent(d.accountName)}&cu=INR`, { margin: 1, width: 560 });

  // Late-payment terms only make sense on a wholesale bill that is still open. Shoppers pay at the door or have paid.
  const all = d.terms.split("\n").map((t) => t.trim()).filter(Boolean);
  const other = all.filter((t) => !/payment|interest|overdue/i.test(t));
  const terms = waiting && trade ? all : waiting ? [...other, "Payment to be made when the order is delivered."] : other;

  const to = [
    trade && o.customer?.name && `Contact Person: ${o.customer.name}`,
    `Mobile: ${o.customer?.mobile || a.mobile || ""}`,
    `Address: ${[a.house, a.street, a.area, a.city].filter(Boolean).join(", ")}${a.pincode ? ` - ${a.pincode}` : ""}`,
    `State: ${withCode(state)}`,
    o.trade?.gst && `GSTIN: ${o.trade.gst}`,
  ].filter(Boolean) as string[];

  return renderToBuffer(
    <Document title={`Invoice ${invoiceNumber(o)}`} author={st.company.name} language="en-IN">
      <Page size="A4" style={s.page}>
        {/* ---------- top band ---------- */}
        <View style={{ height: 96, marginTop: -24 }}>
          <Svg viewBox="0 0 595.28 96" style={[s.abs, { left: 0, top: 0, width: 595.28, height: 96 }]}>
            <Path d="M0 0H285L226 96H0Z" fill={NAVY} />
            <Path d="M291 0H331L281 84.500H239Z" fill={LIME} />
            <Path d="M248 69.500H289.900L281 84.500H239Z" fill={GREEN} />
          </Svg>
          <Image src={img("invoice-mark.png")} style={[s.abs, { left: 22.5, top: 11, width: 69, height: 74 }]} />
          <Image src={img("invoice-name.png")} style={[s.abs, { left: 101, top: 41, width: 136, height: 14 }]} />
          <Text style={[s.abs, { right: 35.5, top: 25, fontFamily: "Montserrat", fontSize: 34, lineHeight: 1.2, color: GREEN }]}>INVOICE</Text>
          {[["Invoice Number:", invoiceNumber(o)], ["Invoice Date:", day(issued)]].map(([k, v], n) => (
            <View key={k} style={[s.abs, s.row, { left: 381, right: 35, top: 65.5 + n * 16.5, justifyContent: "space-between", fontSize: invoiceNumber(o).length > 18 ? 8 : 9.4 }]}><Text>{k}</Text><Text>{v}</Text></View>
          ))}
        </View>

        {/* ---------- to and from ---------- */}
        <View style={[s.row, { marginTop: 21, paddingLeft: 27, minHeight: 137 }]}>
          <View style={{ width: 312, paddingRight: 24, marginRight: 25 }}>
            <Text style={s.h}>Invoice To:</Text>
            <Text style={[s.b, { fontSize: 15.5, marginTop: 6, marginBottom: 6, lineHeight: 1.2 }]}>{trade || o.customer?.name}</Text>
            {to.map((t) => <Text key={t} style={{ fontSize: 9.2, marginBottom: 5, lineHeight: 1.2 }}>{t}</Text>)}
          </View>
          <View style={{ width: 222 }}>
            <Text style={s.h}>Invoice From:</Text>
            <Text style={{ fontFamily: "Montserrat", fontSize: 14, marginTop: 6, marginBottom: 7, lineHeight: 1.2 }}>{st.company.name.replace(/\.$/, "")}</Text>
            {[`Legal Name: ${d.legalName}`, `Business: ${d.business}`, `Location: ${d.location}, India`].map((t) => <Text key={t} style={[s.small, { marginBottom: 5.3 }]}>{t}</Text>)}
            <View style={{ alignSelf: "flex-start", backgroundColor: "#e6f2c9", borderLeftWidth: 3, borderLeftColor: GREEN, paddingVertical: 3.6, paddingLeft: 6, paddingRight: 6, marginTop: 0.5, marginBottom: 6 }}>
              <Text style={{ fontSize: 8.2 }}>GSTIN: <Text style={s.b}>{st.gst}</Text></Text>
            </View>
            <Text style={[s.small, { marginBottom: 5.3 }]}>State Code: 36</Text>
            <Text style={s.small}>FSSAI Reg. No.: {st.fssai}</Text>
          </View>
        </View>

        {/* ---------- items ---------- */}
        <View style={{ marginTop: 8, marginLeft: 18.5, marginRight: 20 }}>
          <View style={[s.row, { height: 29, marginBottom: 2.5 }]} fixed>
            {HEAD.map(([t, w], n) => (
              <View key={t} style={[s.cell, { width: w, backgroundColor: n < 2 ? GREEN : NAVY }, n === 0 ? { marginLeft: 2.5 } : {}, n === 1 ? { alignItems: "flex-start", paddingLeft: 11 } : {}]}>
                <Text style={[s.b, { color: "#fff", fontSize: 9 }]}>{t}</Text>
              </View>
            ))}
          </View>
          {o.items.map((i, k) => {
            const note = [about[String(i.product ?? "")], packName(i.variantLabel)].filter(Boolean).join(" · ");
            return (
              <View key={k} style={[s.row, { minHeight: 34, marginBottom: 1.8 }]} wrap={false}>
                <View style={[s.cell, { width: HEAD[0][1], backgroundColor: ROW }]}><Text>{String(k + 1).padStart(2, "0")}</Text></View>
                <View style={[s.cell, { width: HEAD[1][1], backgroundColor: ROW, alignItems: "flex-start", paddingHorizontal: 9, paddingVertical: 5 }]}>
                  <Text style={[s.b, { fontSize: 9.4 }]}>{i.name}</Text>
                  <Text style={{ fontWeight: 500, fontSize: 7.4, marginTop: 2.5 }}>{note}</Text>
                </View>
                {[rs(i.price), String(i.qty), rs(i.lineTotal)].map((v, n) => <View key={n} style={[s.cell, { width: HEAD[n + 2][1], backgroundColor: ROW }]}><Text>{v}</Text></View>)}
              </View>
            );
          })}
        </View>

        {/* ---------- payment and totals ---------- */}
        <View style={[s.row, { marginTop: 14, paddingLeft: 26 }]} wrap={false}>
          <View style={{ width: 226, marginTop: 15 }}>
            <Text style={[s.h, { marginBottom: 7 }]}>{waiting ? "Payment Method:" : "Payment Details:"}</Text>
            {pay.map(([k, v]) => (
              <View key={k} style={[s.row, { marginBottom: 6.6, fontSize: 8.2 }]}><Text style={{ width: 71 }}>{k}</Text><Text style={[s.b, { flex: 1 }]}>{v}</Text></View>
            ))}
          </View>
          <View style={{ width: 117, paddingTop: 15, paddingLeft: 8, marginRight: 17 }}>
            {qr && (
              <View style={{ width: 106, height: 131, borderWidth: 0.8, borderColor: GREEN, borderRadius: 5, alignItems: "center" }}>
                <View style={{ width: 106, height: 18, backgroundColor: GREEN, borderTopLeftRadius: 5, borderTopRightRadius: 5, alignItems: "center", justifyContent: "center" }}><Text style={[s.b, { color: "#fff", fontSize: 8.2 }]}>SCAN & PAY</Text></View>
                <Image src={qr} style={{ width: 96, height: 96 }} />
                <Text style={{ fontSize: 6.6 }}>PhonePe or any UPI app</Text>
              </View>
            )}
          </View>
          <View style={{ width: 188 }}>
            {lines.map(([k, v]) => <View key={k} style={s.sum}><Text>{k}</Text><Text>{v}</Text></View>)}
            <View style={{ height: 33, backgroundColor: GREEN, flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 9, color: "#fff", marginTop: 1 }}>
              <Text style={[s.b, { fontSize: 11.2 }]}>Grand Total:</Text><Text style={[s.b, { fontSize: 14 }]}>{rs(o.total)}</Text>
            </View>
            <Text style={[s.small, { marginTop: 5, paddingHorizontal: 9, lineHeight: 1.35 }]}>{inWords(o.total)}</Text>
            <Text style={[s.small, { marginTop: 1.5, marginBottom: 9, paddingHorizontal: 9 }]}>HSN: 2105</Text>
            <View style={s.sum}><Text>Amount Received:</Text><Text>{rs(waiting ? 0 : o.total)}</Text></View>
            <View style={s.sum}><Text>Balance Due:</Text><Text>{rs(waiting ? o.total : 0)}</Text></View>
            <View style={[s.sum, { alignItems: "center", marginBottom: 0 }]}>
              <Text>Status:</Text>
              <View style={{ backgroundColor: statusColor, borderRadius: 3.5, minWidth: 50, height: 17.5, paddingHorizontal: 8, alignItems: "center", justifyContent: "center" }}><Text style={[s.b, { color: "#fff", fontSize: 8.2 }]}>{status}</Text></View>
            </View>
          </View>
        </View>

        {/* ---------- terms and signature ---------- */}
        <View style={[s.row, { marginTop: "auto", paddingTop: 12, paddingLeft: 26, paddingRight: 27, justifyContent: "space-between", alignItems: "flex-end" }]} wrap={false}>
          <View style={{ width: 330, paddingBottom: 7 }}>
            <Text style={[s.h, { marginBottom: 7 }]}>Terms & Conditions:</Text>
            {terms.map((t, n) => <Text key={t} style={{ fontSize: 8.2, marginBottom: 5.5 }}>{n + 1}. {t}</Text>)}
          </View>
          <View style={{ width: 176, alignItems: "center" }}>
            <Image src={img("invoice-stamp.png")} style={{ width: 175.6, height: 84 }} />
            <Text style={[s.b, { fontSize: 9, marginTop: 4 }]}>Authorised Signatory</Text>
            <Text style={{ fontWeight: 500, fontSize: 7.4, marginTop: 3 }}>For {st.company.name.replace(/\.$/, "")}</Text>
          </View>
        </View>

        {/* ---------- footer ---------- */}
        <View style={s.foot} fixed>
          <FootItem x={26} icon="phone">{`+91 ${phone}`}</FootItem>
          <FootItem x={143.5} icon="mail">{st.company.email}</FootItem>
          <FootItem x={296.5} icon="pin">{d.location}</FootItem>
          <View style={[s.abs, { left: 434.5, top: 9, width: 0.7, height: 26, backgroundColor: "#4a5272" }]} />
          <Text style={[s.abs, { left: 453, top: 16.8 }]}>Thank You For Your Business</Text>
        </View>
      </Page>
    </Document>
  );
}
