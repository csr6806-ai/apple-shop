"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, Product } from "@/types";
import {
  FREE_SHIPPING_THRESHOLD,
  getProductById,
  SHIPPING_FEE,
} from "@/data/products";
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
  /** 체크된 상품 id (선택 삭제·선택 주문) */
  selectedIds: string[];
  /** 주문서에 넘길 상품 id. null이면 전체 */
  checkoutProductIds: string[] | null;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (product: Product, quantity?: number, opts?: { keepOpen?: boolean }) => void;
  removeItem: (productId: string) => void;
  removeItems: (productIds: string[]) => void;
  /** 삭제 직전 스냅샷을 다시 합침 (undo) */
  restoreItems: (items: CartItem[]) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleSelect: (productId: string) => void;
  selectAll: () => void;
  deselectAll: () => void;
  removeSelected: () => number;
  setCheckoutSelection: (productIds: string[] | null) => void;
  getCheckoutItems: () => CartItem[];
  finishCheckout: () => void;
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
      selectedIds: [],
      checkoutProductIds: null,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      addItem: (product, quantity = 1, opts) => {
        set((state) => {
          const existing = state.items.find(
            (item) => item.product.id === product.id,
          );
          const keepOpen = opts?.keepOpen ?? true;
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.product.id === product.id
                  ? { ...item, quantity: item.quantity + quantity }
                  : item,
              ),
              isOpen: keepOpen ? true : state.isOpen,
              selectedIds: state.selectedIds.includes(product.id)
                ? state.selectedIds
                : [...state.selectedIds, product.id],
            };
          }
          return {
            items: [...state.items, { product, quantity }],
            isOpen: keepOpen ? true : state.isOpen,
            selectedIds: [...state.selectedIds, product.id],
          };
        });
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((item) => item.product.id !== productId),
          selectedIds: state.selectedIds.filter((id) => id !== productId),
          checkoutProductIds: state.checkoutProductIds
            ? state.checkoutProductIds.filter((id) => id !== productId)
            : null,
        }));
      },

      removeItems: (productIds) => {
        const removeSet = new Set(productIds);
        set((state) => ({
          items: state.items.filter((item) => !removeSet.has(item.product.id)),
          selectedIds: state.selectedIds.filter((id) => !removeSet.has(id)),
          checkoutProductIds: state.checkoutProductIds
            ? state.checkoutProductIds.filter((id) => !removeSet.has(id))
            : null,
        }));
      },

      restoreItems: (snapshot) => {
        if (!snapshot.length) return;
        set((state) => {
          const map = new Map(
            state.items.map((item) => [item.product.id, item]),
          );
          for (const item of snapshot) {
            const existing = map.get(item.product.id);
            if (existing) {
              map.set(item.product.id, {
                ...existing,
                quantity: Math.min(99, existing.quantity + item.quantity),
              });
            } else {
              map.set(item.product.id, item);
            }
          }
          const nextItems = Array.from(map.values());
          return {
            items: nextItems,
            selectedIds: nextItems.map((i) => i.product.id),
          };
        });
      },

      updateQuantity: (productId, quantity) => {
        if (quantity < 1) {
          get().removeItem(productId);
          return;
        }
        const next = Math.min(99, Math.floor(quantity));
        set((state) => ({
          items: state.items.map((item) =>
            item.product.id === productId ? { ...item, quantity: next } : item,
          ),
        }));
      },

      clearCart: () =>
        set({
          items: [],
          addressDraft: null,
          selectedIds: [],
          checkoutProductIds: null,
        }),

      toggleSelect: (productId) => {
        set((state) => ({
          selectedIds: state.selectedIds.includes(productId)
            ? state.selectedIds.filter((id) => id !== productId)
            : [...state.selectedIds, productId],
        }));
      },

      selectAll: () => {
        set((state) => ({
          selectedIds: state.items.map((item) => item.product.id),
        }));
      },

      deselectAll: () => set({ selectedIds: [] }),

      removeSelected: () => {
        const ids = get().selectedIds;
        if (ids.length === 0) return 0;
        get().removeItems(ids);
        return ids.length;
      },

      setCheckoutSelection: (productIds) =>
        set({ checkoutProductIds: productIds }),

      getCheckoutItems: () => {
        const { items, checkoutProductIds } = get();
        if (!checkoutProductIds || checkoutProductIds.length === 0) return items;
        const allow = new Set(checkoutProductIds);
        return items.filter((item) => allow.has(item.product.id));
      },

      finishCheckout: () => {
        const { checkoutProductIds, items } = get();
        if (checkoutProductIds && checkoutProductIds.length > 0) {
          const allow = new Set(checkoutProductIds);
          const remaining = items.filter(
            (item) => !allow.has(item.product.id),
          );
          set({
            items: remaining,
            selectedIds: remaining.map((item) => item.product.id),
            checkoutProductIds: null,
            addressDraft: null,
          });
          return;
        }
        get().clearCart();
      },

      reorderFromItems: (orderItems) => {
        let added = 0;
        let skipped = 0;
        for (const line of orderItems) {
          const product = getProductById(line.productId);
          if (!product) {
            skipped += 1;
            continue;
          }
          get().addItem(product, Math.max(1, line.quantity), { keepOpen: true });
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
      name: "apple-shop-cart-v3",
      partialize: (state) => ({
        items: state.items,
        addressDraft: state.addressDraft,
        selectedIds: state.selectedIds,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<CartState>;
        const items = p.items ?? current.items;
        const selectedIds =
          p.selectedIds && p.selectedIds.length > 0
            ? p.selectedIds.filter((id) =>
                items.some((item) => item.product.id === id),
              )
            : items.map((item) => item.product.id);
        return {
          ...current,
          ...p,
          items,
          selectedIds,
          checkoutProductIds: null,
          isOpen: false,
        };
      },
    },
  ),
);
