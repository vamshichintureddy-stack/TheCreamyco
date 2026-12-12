// Colour story for each flavour: a pale backdrop tint, the tub's printed label and the ice cream itself.
// Label colours are deep, print-like shades so cream lettering on them stays legible.
export type FlavourTheme = { bg: string; cup: string; scoop: string; bits?: string };

const THEMES: Record<string, FlavourTheme> = {
  vanilla: { bg: "#E8DDC6", cup: "#2F4A6B", scoop: "#F5EBD6" },
  butterscotch: { bg: "#F1E1C6", cup: "#9A5C28", scoop: "#EBC48A", bits: "#A9682A" },
  chocolate: { bg: "#E9DCCE", cup: "#4A2C20", scoop: "#74482F", bits: "#2E1A12" },
  strawberry: { bg: "#F3DEDA", cup: "#A9353B", scoop: "#F2BFBE", bits: "#B8323C" },
  "caramel-nuts": { bg: "#EFDCC4", cup: "#844A23", scoop: "#DFAE79", bits: "#6E4220" },
  "honeymoon-delight": { bg: "#F3E0D6", cup: "#9C4049", scoop: "#F1CDB3", bits: "#A44A39" },
  "american-nuts": { bg: "#EEE2CF", cup: "#694529", scoop: "#EFDDBF", bits: "#8A5527" },
  "raj-bhog": { bg: "#F3E6C4", cup: "#9C6A12", scoop: "#F1D48A", bits: "#5E8C3C" },
  "kaju-kismis": { bg: "#EFE6D2", cup: "#755A2E", scoop: "#F2E3C3", bits: "#8E5F2B" },
  "kala-jamun": { bg: "#EADCE4", cup: "#4F2549", scoop: "#A97399", bits: "#3E173A" },
  seethapal: { bg: "#E3EADB", cup: "#3A6F4B", scoop: "#EDEED6", bits: "#2a241c" },
  chikku: { bg: "#ECDFD0", cup: "#694629", scoop: "#D5AE87", bits: "#4E3220" },
  "tutti-frutti": { bg: "#F3E4DA", cup: "#A9353B", scoop: "#F4EAD5", bits: "#3E8E4A" },
  pista: { bg: "#E4EAD3", cup: "#4F6B33", scoop: "#CBD8A6", bits: "#6E8B3D" },
  mango: { bg: "#F6E3BE", cup: "#B8641A", scoop: "#F2B84B" },
  "black-currant": { bg: "#E8DDEB", cup: "#4F2E5E", scoop: "#B591C2", bits: "#2E1A3A" },
  "tender-coconut": { bg: "#E6ECDF", cup: "#3F6B4E", scoop: "#F3F0E4" },
};

const FALLBACK: FlavourTheme[] = [
  { bg: "#EFE6D3", cup: "#2F4A6B", scoop: "#F5EBD6" },
  { bg: "#E3EADB", cup: "#3A6F4B", scoop: "#E4EDD9" },
  { bg: "#F3DEDA", cup: "#A9353B", scoop: "#F2BFBE" },
  { bg: "#F1E1C6", cup: "#9A5C28", scoop: "#EBC48A" },
];

export function flavourTheme(slug: string, accent?: string, i = 0): FlavourTheme {
  const t = THEMES[slug];
  if (t) return t;
  const f = FALLBACK[i % FALLBACK.length];
  return accent ? { ...f, scoop: accent } : f;
}
