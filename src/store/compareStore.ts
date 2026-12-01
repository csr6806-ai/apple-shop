"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getProductById } from "@/data/products";
import type { Product } from "@/types";

const MAX = 2;

interface CompareState {
  ids: string[];
  toggle: (productId: string) => { ok: boolean; message?: string };
  has: (productId: string) => boolean;
  clear: () => void;
  getProducts: () => Product[];
}

export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (productId) => {
        const { ids } = get();
        if (ids.includes(productId)) {
          set({ ids: ids.filter((id) => id !== productId) });
          return { ok: true };
        }
        if (ids.length >= MAX) {
          return {
            ok: false,
            message: `비교는 최대 ${MAX}개까지 가능합니다`,
          };
        }
        set({ ids: [...ids, productId] });
        return { ok: true };
      },
      has: (productId) => get().ids.includes(productId),
      clear: () => set({ ids: [] }),
      getProducts: () =>
        get()
          .ids.map((id) => getProductById(id))
          .filter((p): p is Product => Boolean(p)),
    }),
    { name: "apple-shop-compare-v1" },
  ),
);
