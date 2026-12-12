// Official THE CREAMY CO ice cream catalogue across Classic, Dry Fruits, and Natural Fruits ranges.
// Every flavour is offered in 100 ml Cup, 1 Litre Family Pack, and 4 Litres Bulk Tub formats.

type MenuItem = {
  name: string;
  slug: string;
  flavour: string;
  category: "classic" | "dry-fruits" | "natural-fruits";
  accent: string;
  bulk4LPrice: number;
  family1LPrice: number;
  cup100MlPrice: number;
  shortDescription: string;
};

const roundTo5 = (n: number) => Math.max(20, Math.round(n / 5) * 5);

const makeItem = (
  name: string,
  slug: string,
  category: MenuItem["category"],
  accent: string,
  bulk4LPrice: number,
  shortDescription: string
): MenuItem => ({
  name,
  slug,
  flavour: category === "classic" ? "Classic Range" : category === "dry-fruits" ? "Dry Fruits Range" : "Natural Fruits Range",
  category,
  accent,
  bulk4LPrice,
  family1LPrice: roundTo5(bulk4LPrice * 0.3),
  cup100MlPrice: roundTo5((bulk4LPrice / 40) * 1.8),
  shortDescription,
});

const MENU: MenuItem[] = [
  // Our Classic Range
  makeItem("Vanilla", "vanilla", "classic", "#F4E8CF", 350, "Rich, creamy classic vanilla crafted with 35–40% organic cream."),
  makeItem("Butterscotch", "butterscotch", "classic", "#D9A35B", 440, "Smooth caramel-butterscotch ice cream folded with golden praline crunch."),
  makeItem("Chocolate", "chocolate", "classic", "#5A3A2B", 450, "Velvety dark cocoa ice cream with a deep, rich chocolate finish."),
  makeItem("Strawberry", "strawberry", "classic", "#E9A2AB", 350, "Creamy, bright strawberry ice cream loved across every age group."),
  makeItem("Tutti Frutti", "tutti-frutti", "classic", "#F3E6CC", 350, "Creamy vanilla base loaded with colourful candied fruit bits."),

  // Dry Fruits Range
  makeItem("Caramel Nuts", "caramel-nuts", "dry-fruits", "#C68B49", 700, "Silky caramel ice cream generously studded with roasted crunchy nuts."),
  makeItem("Honeymoon Delight", "honeymoon-delight", "dry-fruits", "#E4B28D", 650, "Signature indulgent dry-fruit and sweet-spiced cream blend."),
  makeItem("American Nuts", "american-nuts", "dry-fruits", "#C89B6E", 700, "Rich cream loaded with roasted almonds, cashews, and jelly bites."),
  makeItem("Raj Bhog", "raj-bhog", "dry-fruits", "#E8BE67", 650, "Royal saffron and cardamom cream finished with pistachios and almonds."),
  makeItem("Kaju Kismis", "kaju-kismis", "dry-fruits", "#D5C097", 800, "Whole roasted cashews and plump golden raisins folded into rich organic cream."),
  makeItem("Pista", "pista", "dry-fruits", "#C9D6A3", 650, "Pistachio ice cream studded with chopped roasted pistachios."),

  // Natural Fruits Range
  makeItem("Kala Jamun", "kala-jamun", "natural-fruits", "#754668", 1350, "Real jamun fruit pulp churned into a refreshing, tangy-sweet scoop."),
  makeItem("Seethapal", "seethapal", "natural-fruits", "#C4D1A7", 1350, "Authentic custard apple pulp folded delicately into pure creamy milk base."),
  makeItem("Chikku", "chikku", "natural-fruits", "#A47B5B", 1550, "Naturally sweet, velvety sapota fruit ice cream crafted from real chikku."),
  makeItem("Mango", "mango", "natural-fruits", "#F2B84B", 1350, "Real mango pulp churned into a rich, sunny scoop."),
  makeItem("Black Currant", "black-currant", "natural-fruits", "#9C6FA8", 1350, "Tangy black currant ice cream with whole berry pieces."),
  makeItem("Tender Coconut", "tender-coconut", "natural-fruits", "#EFEBDD", 1350, "Tender coconut churned into a light, creamy, refreshing scoop."),
];

const v = (sku: string, label: string, size: string, packaging: string, price: number, stock = 100) => ({
  sku,
  label,
  size,
  packaging,
  price,
  stock,
  lowStockThreshold: 5,
  active: true,
});

export const OFFICIAL_PRODUCTS = MENU.map((p, i) => ({
  name: p.name,
  slug: p.slug,
  flavour: p.flavour,
  category: p.category,
  shortDescription: p.shortDescription,
  description: `${p.shortDescription} Crafted with 35–40% organic cream (100% pure milk-based options also available). Available in 100 ml Cup, 1 Litre Family Pack, and 4 Litres Bulk Tub.`,
  images: [] as string[],
  accent: p.accent,
  ingredients: "35–40% organic cream, pure milk solids, natural flavourings (100% pure milk-based options available).",
  storage: "Keep frozen at -18°C or below.",
  variants: [
    v(`${p.slug}-100ml`, "Cup", "100 ml", "Single-serve cup", p.cup100MlPrice),
    v(`${p.slug}-1l`, "Family Pack", "1 litre", "Family tub", p.family1LPrice),
    v(`${p.slug}-4l`, "Bulk Tub", "4 litres", "4L bulk pack", p.bulk4LPrice),
  ],
  featured: true,
  isPlaceholder: false,
  status: "active" as const,
  order: i,
}));

// Kept exported under SAMPLE_PRODUCTS as fallback if the database is unreachable.
export const SAMPLE_PRODUCTS = OFFICIAL_PRODUCTS;
export const FLAVOUR_NAMES = OFFICIAL_PRODUCTS.map((p) => p.name);
