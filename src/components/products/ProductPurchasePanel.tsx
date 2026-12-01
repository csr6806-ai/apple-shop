"use client";

import { Heart, Minus, Plus } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/types";
import { formatPrice } from "@/data/products";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";

export default function ProductPurchasePanel({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((s) => s.addItem);
  const toggleWish = useWishlistStore((s) => s.toggle);
  const wished = useWishlistStore((s) => s.has(product.id));

  return (
    <div className="mt-8 space-y-4 border border-border bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">수량</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="수량 감소"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-border hover:bg-warm-beige"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center text-sm font-bold">{quantity}</span>
          <button
            type="button"
            aria-label="수량 증가"
            onClick={() => setQuantity((q) => q + 1)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-border hover:bg-warm-beige"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>
      <p className="text-right text-sm text-muted">
        합계{" "}
        <strong className="text-base text-deep-red">
          {formatPrice(product.price * quantity)}
        </strong>
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => toggleWish(product.id)}
          aria-label={wished ? "찜 해제" : "찜하기"}
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border ${
            wished
              ? "border-deep-red bg-deep-red/10 text-deep-red"
              : "border-border text-muted hover:bg-warm-beige"
          }`}
        >
          <Heart className={`h-5 w-5 ${wished ? "fill-current" : ""}`} />
        </button>
        <button
          type="button"
          onClick={() => addItem(product, quantity)}
          className="flex h-12 flex-1 items-center justify-center rounded-lg bg-deep-red text-sm font-semibold text-white hover:bg-deep-red-dark"
        >
          장바구니 담기
        </button>
      </div>
    </div>
  );
}
