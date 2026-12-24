"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type TradeLine = { productId: string; sku: string; qty: number };
type S = { owner: string; lines: TradeLine[]; claim: (owner: string) => void; setQty: (productId: string, sku: string, qty: number) => void; replace: (lines: TradeLine[]) => void; clear: () => void };

/** The bulk order being built in the trade portal. It belongs to one account and empties if another signs in. */
export const useTradeOrder = create<S>()(
  persist(
    (set, get) => ({
      owner: "",
      lines: [],
      claim: (owner) => { if (get().owner !== owner) set({ owner, lines: [] }); },
      setQty: (productId, sku, qty) => {
        const rest = get().lines.filter((l) => !(l.productId === productId && l.sku === sku));
        set({ lines: qty > 0 ? [...rest, { productId, sku, qty: Math.min(Math.floor(qty), 1000) }] : rest });
      },
      replace: (lines) => set({ lines }),
      clear: () => set({ lines: [] }),
    }),
    { name: "tcc-trade-order", partialize: (s) => ({ owner: s.owner, lines: s.lines }) }
  )
);
