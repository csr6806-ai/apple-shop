"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getProductById } from "@/data/products";
import type { Product } from "@/types";

interface WishlistState {
  ids: string[];
  toggle: (productId: string) => void;
  has: (productId: string) => boolean;
  clear: () => void;
  getProducts: () => Product[];
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (productId) => {
        set((state) => ({
          ids: state.ids.includes(productId)
            ? state.ids.filter((id) => id !== productId)
            : [...state.ids, productId],
        }));
      },
      has: (productId) => get().ids.includes(productId),
      clear: () => set({ ids: [] }),
      getProducts: () =>
        get()
          .ids.map((id) => getProductById(id))
          .filter((p): p is Product => Boolean(p)),
    }),
    { name: "apple-shop-wishlist" },
  ),
);
