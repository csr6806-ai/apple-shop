"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, Product } from "@/types";
import { FREE_SHIPPING_THRESHOLD, getProductById, SHIPPING_FEE } from "@/data/products";
import type { OrderItemJson } from "@/types/database";

export interface CheckoutAddressDraft {
  ordererName?: string;
  ordererPhone?: string;
  recipientName: string;
  recipientPhone: string;
  zipCode: string;
  address: string;
  addressDetail: string;
  deliveryRequest?: string;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  addressDraft: CheckoutAddressDraft | null;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  reorderFromItems: (items: OrderItemJson[]) => {
    added: number;
    skipped: number;
  };
  setAddressDraft: (draft: CheckoutAddressDraft | null) => void;
  getItemCount: () => number;
  getSubtotal: () => number;
  getShippingFee: () => number;
  getTotal: () => number;
  getRemainingForFreeShipping: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      addressDraft: null,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      addItem: (product, quantity = 1) => {
        set((state) => {
          const existing = state.items.find(
            (item) => item.product.id === product.id,
          );
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.product.id === product.id
                  ? { ...item, quantity: item.quantity + quantity }
                  : item,
              ),
              isOpen: true,
            };
          }
          return {
            items: [...state.items, { product, quantity }],
            isOpen: true,
          };
        });
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((item) => item.product.id !== productId),
        }));
      },

      updateQuantity: (productId, quantity) => {
        if (quantity < 1) {
          get().removeItem(productId);
          return;
        }
        set((state) => ({
          items: state.items.map((item) =>
            item.product.id === productId ? { ...item, quantity } : item,
          ),
        }));
      },

      clearCart: () => set({ items: [], addressDraft: null }),

      reorderFromItems: (orderItems) => {
        let added = 0;
        let skipped = 0;
        for (const line of orderItems) {
          const product = getProductById(line.productId);
          if (!product) {
            skipped += 1;
            continue;
          }
          get().addItem(product, Math.max(1, line.quantity));
          added += 1;
        }
        set({ isOpen: true });
        return { added, skipped };
      },

      setAddressDraft: (draft) => set({ addressDraft: draft }),

      getItemCount: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),

      getSubtotal: () =>
        get().items.reduce(
          (sum, item) => sum + item.product.price * item.quantity,
          0,
        ),

      getShippingFee: () => {
        const subtotal = get().getSubtotal();
        if (subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
        return SHIPPING_FEE;
      },

      getTotal: () => get().getSubtotal() + get().getShippingFee(),

      getRemainingForFreeShipping: () => {
        const remaining = FREE_SHIPPING_THRESHOLD - get().getSubtotal();
        return remaining > 0 ? remaining : 0;
      },
    }),
    {
      name: "apple-shop-cart-v2",
      partialize: (state) => ({
        items: state.items,
        addressDraft: state.addressDraft,
      }),
    },
  ),
);
