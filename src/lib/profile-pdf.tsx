import "server-only";
import path from "path";
import fs from "fs";
import { Document, Font, Image, Link, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import QRCode from "qrcode";
import type { PublicSettings } from "./settings";
import type { ProductDTO } from "./types";
import type { Range } from "./ranges";
import { COMPLIANCE } from "./compliance";
import { PROFILE_TEXT, type ProfileKey } from "./profile-text";
import { SITE } from "./site";

const root = process.cwd();
const font = (family: string, w: number, s = "normal") => path.join(root, "node_modules/@fontsource", family, "files", `${family}-latin-${w}-${s}.woff`);
// Read as bytes: the PDF library takes a Windows path such as C:\... for a web address.
const img = (n: string) => ({ data: fs.readFileSync(path.join(root, "public/images/pdf", n)), format: "png" as const });
const has = (n: string) => fs.existsSync(path.join(root, "public/images/pdf", n));
let ready = false;
function fonts() {
  if (ready) return;
  Font.register({ family: "Fraunces", fonts: [{ src: font("fraunces", 400) }, { src: font("fraunces", 400, "italic"), fontStyle: "italic" }] });
  Font.register({ family: "Manrope", fonts: [{ src: font("manrope", 400) }, { src: font("manrope", 600), fontWeight: 600 }] });
  Font.registerHyphenationCallback((w) => [w]);
  ready = true;
}

const C = { dark: "#210852", brown: "#220b4e", cream: "#fbf8ff", paper: "#fbf8ff", gold: "#dcc49c", toffee: "#6a35d0", soft: "#65558f", line: "#d9cdf0" };
const s = StyleSheet.create({
  page: { backgroundColor: C.paper, color: C.brown, fontFamily: "Manrope", fontSize: 10.5, lineHeight: 1.6, paddingTop: 54, paddingBottom: 62, paddingHorizontal: 50 },
  cover: { backgroundColor: C.dark, color: C.cream, fontFamily: "Manrope", padding: 50 },
  h: { fontFamily: "Fraunces", fontSize: 25, lineHeight: 1.2, marginBottom: 12 },
  h3: { fontFamily: "Fraunces", fontSize: 14.5, lineHeight: 1.3 },
  block: { marginBottom: 32 },
  muted: { color: C.soft },
  row: { flexDirection: "row" },
  foot: { position: "absolute", left: 50, right: 50, top: 785, height: 40, flexDirection: "row", justifyContent: "space-between", fontSize: 8.5, color: C.soft, borderTopWidth: 0.7, borderTopColor: C.line, paddingTop: 9 },
});

const Foot = () => (
  <View style={s.foot} fixed>
    <Text>THE CREAMY CO</Text>
    <Text render={({ pageNumber }) => String(pageNumber)} />
  </View>
);

export async function companyProfilePdf(st: PublicSettings, products: ProductDTO[], ranges: Range[]) {
  fonts();
  const t = (k: ProfileKey) => st.profile[k] || PROFILE_TEXT[k];
  const c = st.company;
  const home = /localhost|127\.0\.0\.1/.test(SITE.url) ? "https://www.thecreamyco.com" : SITE.url.replace(/\/$/, "");
  const site = home.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const qr = await QRCode.toDataURL(home, { margin: 1, width: 480, color: { dark: C.dark, light: "#ffffff" } });
  const groups = ranges.map((r) => ({ ...r, items: products.filter((p) => p.category === r.slug) })).filter((g) => g.items.length);
  const cup = (slug: string) => (/^[a-z0-9-]+$/.test(slug) && has(`${slug}.png`) ? img(`${slug}.png`) : null);

  return renderToBuffer(
    <Document title="THE CREAMY CO company profile" author="THE CREAMY CO" language="en-IN">
      <Page size="A4" style={s.cover}>
        <View style={[s.row, { alignItems: "center" }]}>
          <Image src={img("_logo.png")} style={{ width: 54, height: 54, borderRadius: 27 }} />
          <Text style={{ fontFamily: "Fraunces", fontSize: 18, marginLeft: 12 }}>THE CREAMY CO</Text>
        </View>
        <Text style={{ fontFamily: "Fraunces", fontSize: 50, lineHeight: 1.08, marginTop: 84 }}>Company profile</Text>
        <Text style={{ fontSize: 13, color: C.gold, marginTop: 14 }}>Ice cream made in Hyderabad</Text>
        <Image src={img("box-4l.png")} style={{ width: 355, alignSelf: "flex-end", marginTop: 46 }} />
        <View style={{ position: "absolute", left: 50, right: 50, bottom: 44, flexDirection: "row", justifyContent: "space-between", fontSize: 10.5, color: "#cbbdea" }}>
          <Text>{site}</Text>
          <Text>+91 {c.phone}</Text>
        </View>
      </Page>

      <Page size="A4" style={s.page}>
        <Foot />
        <View style={s.block}><Text style={s.h}>Who we are</Text><Text>{t("intro")}</Text></View>
        <View style={s.block}><Text style={s.h}>Our story</Text><Text>{t("story")}</Text></View>
        <View style={s.block}><Text style={s.h}>How we make it</Text><Text>{t("manufacturing")}</Text></View>
        <View wrap={false}>
          <Text style={s.h}>Pack sizes</Text>
          <View style={[s.row, { backgroundColor: "#e6dbfb", borderRadius: 8, padding: 18, alignItems: "flex-end" }]}>
            {[["vanilla.png", 70, "100 ml cup", "Single serve"], ["tub-1l.png", 118, "1 litre tub", "For the family"], ["box-4l.png", 124, "4 litre carton", "For shops, cafés and events"]].map(([f, w, a, b]) => (
              <View key={String(a)} style={{ flex: 1, alignItems: "center" }}>
                <Image src={img(String(f))} style={{ width: Number(w) }} />
                <Text style={[s.h3, { marginTop: 9 }]}>{a}</Text>
                <Text style={[s.muted, { fontSize: 9 }]}>{b}</Text>
              </View>
            ))}
          </View>
        </View>
      </Page>

      <Page size="A4" style={s.page}>
        <Foot />
        <Text style={s.h}>Our flavours</Text>
        <Text style={[s.muted, { marginBottom: 20 }]}>{products.length} flavours, in cups, tubs and 4 litre cartons.</Text>
        {groups.map((g) => (
          <View key={g.slug} wrap={g.items.length > 12} style={{ borderTopWidth: 0.7, borderTopColor: C.line, paddingTop: 10, marginBottom: 14 }}>
            <Text style={[s.h3, { marginBottom: 8 }]}>{g.name}</Text>
            <View style={[s.row, { flexWrap: "wrap" }]}>
              {g.items.map((p) => {
                const src = cup(p.slug);
                return (
                  <View key={p._id} style={{ width: "16.66%", alignItems: "center", marginBottom: 10, paddingHorizontal: 3 }} wrap={false}>
                    {src && <Image src={src} style={{ width: 60, height: 69 }} />}
                    <Text style={{ fontSize: 9, fontWeight: 600, textAlign: "center", marginTop: 4, lineHeight: 1.3 }}>{p.name}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        ))}
      </Page>

      <Page size="A4" style={s.page}>
        <Foot />
        <View style={s.block}>
          <Text style={s.h}>Wholesale</Text>
          <Text>{t("wholesale")}</Text>
          <Link src={`${home}/retailer-registration`} style={{ color: C.toffee, fontWeight: 600, marginTop: 7 }}>{site}/retailer-registration</Link>
        </View>
        <View style={s.block}>
          <Text style={s.h}>Distributors</Text>
          <Text>{t("distributor")}</Text>
          <Link src={`${home}/become-a-distributor`} style={{ color: C.toffee, fontWeight: 600, marginTop: 7 }}>{site}/become-a-distributor</Link>
        </View>
        <View style={s.block} wrap={false}>
          <Text style={s.h}>Registrations</Text>
          <View style={[s.row, { borderTopWidth: 0.7, borderBottomWidth: 0.7, borderColor: C.line, paddingVertical: 13 }]}>
            <View style={{ flex: 1 }}><Text style={[s.muted, { fontSize: 9 }]}>FSSAI licence number</Text><Text style={s.h3}>{st.fssai}</Text><Text style={[s.muted, { fontSize: 9 }]}>Valid till {COMPLIANCE.fssaiValidTill}</Text></View>
            <View style={{ flex: 1 }}><Text style={[s.muted, { fontSize: 9 }]}>GSTIN</Text><Text style={s.h3}>{st.gst}</Text><Text style={[s.muted, { fontSize: 9 }]}>Registered since {COMPLIANCE.gstSince}</Text></View>
          </View>
        </View>
        <View style={[s.row, { backgroundColor: C.dark, color: C.cream, borderRadius: 8, padding: 26 }]} wrap={false}>
          <View style={{ flex: 1, paddingRight: 24 }}>
            <Text style={[s.h, { marginBottom: 10 }]}>Contact us</Text>
            <Text>{[c.phone, c.phone2].filter(Boolean).map((n) => `+91 ${n}`).join("   ")}</Text>
            <Text>{c.email}</Text>
            <Text style={{ marginTop: 7, color: "#cbbdea" }}>{c.address}</Text>
          </View>
          <View style={{ alignItems: "center" }}>
            <Image src={qr} style={{ width: 104, height: 104, borderRadius: 4 }} />
            <Text style={{ fontSize: 9, marginTop: 7, color: C.gold }}>{site}</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}
