// WhatsApp message texts. The number itself always comes from Admin > Settings.
const line = (k: string, v?: string | number) => (v ? `\n${k}: ${v}` : "");
type Item = { name: string; size?: string; qty?: number; url?: string };

export const waRetail = (i: Item) => `Hi THE CREAMY CO, I'd like to know more about this ice cream.\n${line("Product", i.name)}${line("Pack size", i.size)}${line("Quantity", i.qty)}${line("Link", i.url)}`;
export const waWholesale = (i?: Item) =>
  i
    ? `Hi THE CREAMY CO, I have a wholesale enquiry.\n${line("Product", i.name)}${line("Pack size", i.size)}${line("Quantity", i.qty)}${line("Link", i.url)}\n\nPlease share the wholesale price.`
    : "Hi THE CREAMY CO, I have a wholesale enquiry for 4 litre cartons.\n\nBusiness name:\nArea:\nFlavours and quantity:";
export const waDistributor = (id?: string) =>
  id ? `Hi THE CREAMY CO, I have a question about my application ${id}.` : "Hi THE CREAMY CO, I'd like to become a distributor.\n\nName:\nBusiness name:\nCity and area:";
export const waCatering = "Hi THE CREAMY CO, I'd like ice cream for an event.\n\nDate:\nNumber of guests:\nPlace:";
export const waGeneral = "Hi THE CREAMY CO, I have a question.";

/** What the floating button says when the page itself has not set something more exact. */
export function waForPath(path: string) {
  if (/^\/(become-a-distributor|application-status)/.test(path)) return waDistributor();
  if (/^\/(wholesale|trade|retailer-registration)/.test(path)) return waWholesale();
  if (path.startsWith("/catering")) return waCatering;
  return waGeneral;
}
