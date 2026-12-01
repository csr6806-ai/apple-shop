"use client";

import Link from "next/link";
import { Heart, Minus, Plus } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/types";
import {
  FREE_SHIPPING_THRESHOLD,
  formatPrice,
  SHIPPING_FEE,
} from "@/data/products";
import { useCartStore } from "@/store/cartStore";
import { useToastStore } from "@/store/toastStore";
import { useWishlistStore } from "@/store/wishlistStore";

export default function ProductPurchasePanel({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const showToast = useToastStore((s) => s.show);
  const toggleWish = useWishlistStore((s) => s.toggle);
  const wished = useWishlistStore((s) => s.has(product.id));

  const lineTotal = product.price * quantity;
  const needsShipHint = lineTotal < FREE_SHIPPING_THRESHOLD;

  const handleAdd = () => {
    addItem(product, quantity);
    showToast(`${product.name} ${quantity}개를 담았습니다`, {
      label: "장바구니",
      onClick: () => openCart(),
    });
  };

  const handleWish = () => {
    const next = !wished;
    toggleWish(product.id);
    showToast(
      next ? "찜 목록에 추가했습니다" : "찜을 해제했습니다",
      next ? { label: "찜 보기", href: "/wishlist" } : null,
    );
  };

  return (
    <>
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
              onClick={() => setQuantity((q) => Math.min(99, q + 1))}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-border hover:bg-warm-beige"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
        <p className="text-right text-sm text-muted">
          합계{" "}
          <strong className="text-base text-deep-red">
            {formatPrice(lineTotal)}
          </strong>
        </p>
        {needsShipHint ? (
          <p className="rounded-lg bg-warm-beige/80 px-3 py-2 text-xs leading-relaxed text-muted">
            {formatPrice(FREE_SHIPPING_THRESHOLD)} 이상이면 무료배송 · 기본 배송비{" "}
            {formatPrice(SHIPPING_FEE)} · 지금{" "}
            {formatPrice(FREE_SHIPPING_THRESHOLD - lineTotal)} 더하면 무료
          </p>
        ) : (
          <p className="rounded-lg bg-forest-green/10 px-3 py-2 text-xs font-semibold text-forest-green">
            이 구성만으로 무료배송 조건을 충족합니다
          </p>
        )}
        <div className="hidden gap-2 sm:flex">
          <button
            type="button"
            onClick={handleWish}
            aria-label={wished ? "찜 해제" : "찜하기"}
            aria-pressed={wished}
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
            onClick={handleAdd}
            className="flex h-12 flex-1 items-center justify-center rounded-lg bg-deep-red text-sm font-semibold text-white hover:bg-deep-red-dark"
          >
            장바구니 담기
          </button>
          <Link
            href="/checkout"
            onClick={() => addItem(product, quantity)}
            className="flex h-12 flex-1 items-center justify-center rounded-lg border border-forest-green text-sm font-semibold text-forest-green hover:bg-warm-beige"
          >
            바로 주문
          </Link>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white/95 px-4 py-3 backdrop-blur sm:hidden safe-pb">
        <div className="mx-auto flex max-w-6xl gap-2">
          <button
            type="button"
            onClick={handleWish}
            aria-label={wished ? "찜 해제" : "찜하기"}
            aria-pressed={wished}
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border ${
              wished
                ? "border-deep-red bg-deep-red/10 text-deep-red"
                : "border-border text-muted"
            }`}
          >
            <Heart className={`h-5 w-5 ${wished ? "fill-current" : ""}`} />
          </button>
          <button
            type="button"
            onClick={handleAdd}
            className="flex h-12 flex-1 items-center justify-center rounded-lg bg-deep-red text-sm font-semibold text-white"
          >
            담기 · {formatPrice(lineTotal)}
          </button>
        </div>
      </div>
      <div className="h-20 sm:hidden" aria-hidden />
    </>
  );
}
