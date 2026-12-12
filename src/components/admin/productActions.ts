"use client";
import { api } from "./ui";
import type { ProductDTO } from "@/lib/types";

export const slugify = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Strips server-only fields so a product can be sent back to the save API. */
export function productBody(p: ProductDTO) {
  const body = { ...p, variants: p.variants.map((v) => ({ ...v, sku: v.sku || `${p.slug}-${slugify(v.label)}` })) } as Record<string, unknown>;
  for (const k of ["_id", "createdAt", "updatedAt", "__v", "soldCount"]) delete body[k];
  return body;
}

/** Makes a draft copy with new slug and SKUs and zero stock. */
export async function duplicateProduct(p: ProductDTO) {
  const stamp = Date.now().toString(36).slice(-4);
  const copy = { ...p, name: `${p.name} (copy)`, slug: `${p.slug}-copy-${stamp}`, status: "draft", featured: false, variants: p.variants.map((v) => ({ ...v, sku: `${v.sku || slugify(v.label)}-copy-${stamp}`, stock: 0 })) } as ProductDTO;
  return api<{ item: ProductDTO }>("/api/admin/r/products", "POST", productBody(copy));
}

/** Asks first, then deletes permanently. The server refuses products that are in past orders. */
export async function deleteProduct(p: { _id: string; name: string }) {
  if (!confirm(`Delete "${p.name}" permanently? This can't be undone.\n\nIf it's part of past orders it will be refused, and you can archive it instead.`)) return false;
  await api(`/api/admin/r/products/${p._id}?permanent=1`, "DELETE");
  return true;
}
