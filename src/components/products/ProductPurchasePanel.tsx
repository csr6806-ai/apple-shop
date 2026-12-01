"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Gift, Heart, Minus, Plus, Truck } from "lucide-react";
import { estimateArrivalLabel } from "@/lib/shipping-eta";
import { useState } from "react";
import type { Product } from "@/types";
import {
  AVAILABILITY_LABEL,
  canAddToCart,
  FREE_SHIPPING_THRESHOLD,
  formatPrice,
  SHIPPING_FEE,
} from "@/data/products";
import { useCartStore } from "@/store/cartStore";
import { useCompareStore } from "@/store/compareStore";
import { useToastStore } from "@/store/toastStore";
import { useWishlistStore } from "@/store/wishlistStore";

export default function ProductPurchasePanel({ product }: { product: Product }) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const showToast = useToastStore((s) => s.show);
  const toggleWish = useWishlistStore((s) => s.toggle);
  const wished = useWishlistStore((s) => s.has(product.id));
  const toggleCompare = useCompareStore((s) => s.toggle);
  const comparing = useCompareStore((s) => s.has(product.id));

  const lineTotal = product.price * quantity;
  const needsShipHint = lineTotal < FREE_SHIPPING_THRESHOLD;
  const purchasable = canAddToCart(product);
  const availability = product.availability || "in_stock";
  const arrivalLabel = estimateArrivalLabel();

  const handleAdd = () => {
    if (!purchasable) {
      showToast("제철 한정 상품은 시즌 오픈 후 담을 수 있습니다");
      return;
    }
    addItem(product, quantity);
    showToast(`${product.name} ${quantity}개를 담았습니다`, {
      label: "장바구니",
      onClick: () => openCart(),
    });
  };

  const handleBuyNow = () => {
    if (!purchasable) {
      showToast("제철 한정 상품은 시즌 오픈 후 주문할 수 있습니다");
      return;
    }
    addItem(product, quantity);
  };

  const handleGiftOrder = () => {
    if (!purchasable) {
      showToast("제철 한정 상품은 시즌 오픈 후 선물 주문할 수 있습니다");
      return;
    }
    addItem(product, quantity);
    router.push("/checkout?gift=1");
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
        {availability !== "in_stock" && (
          <p
            className={`rounded-lg px-3 py-2 text-xs font-semibold ${
              availability === "seasonal"
                ? "bg-amber-50 text-amber-900"
                : "bg-deep-red/10 text-deep-red"
            }`}
          >
            {AVAILABILITY_LABEL[availability]}
            {availability === "seasonal"
              ? " · 시즌 오픈 전까지 주문 예약만 안내됩니다"
              : " · 서둘러 담아 주세요"}
          </p>
        )}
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
        <div className="flex items-start gap-2 rounded-lg border border-border bg-cream/60 px-3 py-2.5 text-xs text-muted">
          <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest-green" />
          <p>
            {product.shipping}
            <span className="mt-0.5 block font-semibold text-foreground">
              예상 도착 · {arrivalLabel} 전후
            </span>
          </p>
        </div>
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
            disabled={!purchasable}
            className="flex h-12 flex-1 items-center justify-center rounded-lg bg-deep-red text-sm font-semibold text-white hover:bg-deep-red-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            장바구니 담기
          </button>
          <Link
            href="/checkout"
            onClick={(e) => {
              if (!purchasable) {
                e.preventDefault();
                handleBuyNow();
                return;
              }
              handleBuyNow();
            }}
            className={`flex h-12 flex-1 items-center justify-center rounded-lg border border-forest-green text-sm font-semibold text-forest-green hover:bg-warm-beige ${
              !purchasable ? "pointer-events-none opacity-50" : ""
            }`}
            aria-disabled={!purchasable}
          >
            바로 주문
          </Link>
        </div>
        <button
          type="button"
          onClick={handleGiftOrder}
          disabled={!purchasable}
          className="hidden h-11 w-full items-center justify-center gap-2 rounded-lg border border-border text-sm font-semibold text-foreground hover:bg-warm-beige disabled:cursor-not-allowed disabled:opacity-50 sm:flex"
        >
          <Gift className="h-4 w-4" />
          선물로 주문
        </button>
        <button
          type="button"
          onClick={() => {
            const was = comparing;
            const result = toggleCompare(product.id);
            if (!result.ok) {
              showToast(result.message || "비교에 실패했습니다");
              return;
            }
            showToast(
              was ? "비교함에서 제거했습니다" : "비교함에 담았습니다",
              was ? null : { label: "비교표", href: "/compare" },
            );
          }}
          className={`hidden h-10 w-full items-center justify-center rounded-lg text-sm font-semibold sm:flex ${
            comparing
              ? "bg-forest-green/10 text-forest-green"
              : "border border-border text-muted hover:bg-warm-beige hover:text-foreground"
          }`}
        >
          {comparing ? "비교 중 · 빼기" : "다른 상품과 비교하기"}
        </button>
      </div>

      {/* 모바일 sticky: 찜 · 담기 · 바로주문 (데스크톱 패리티) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white/95 px-3 py-3 backdrop-blur sm:hidden safe-pb">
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
            disabled={!purchasable}
            className="flex h-12 min-w-0 flex-1 items-center justify-center rounded-lg border border-deep-red text-sm font-semibold text-deep-red disabled:opacity-50"
          >
            담기
          </button>
          <Link
            href="/checkout"
            onClick={(e) => {
              if (!purchasable) {
                e.preventDefault();
                showToast("제철 한정 상품은 시즌 오픈 후 주문할 수 있습니다");
                return;
              }
              addItem(product, quantity);
            }}
            className={`flex h-12 min-w-0 flex-[1.4] items-center justify-center rounded-lg bg-deep-red text-sm font-semibold text-white ${
              !purchasable ? "pointer-events-none opacity-50" : ""
            }`}
          >
            바로 주문 · {formatPrice(lineTotal)}
          </Link>
        </div>
        <button
          type="button"
          onClick={handleGiftOrder}
          disabled={!purchasable}
          className="mx-auto mt-2 flex h-10 w-full max-w-6xl items-center justify-center gap-1.5 rounded-lg text-xs font-semibold text-forest-green disabled:opacity-50"
        >
          <Gift className="h-3.5 w-3.5" />
          선물로 주문하기
        </button>
      </div>
      <div className="h-28 sm:hidden" aria-hidden />
    </>
  );
}
