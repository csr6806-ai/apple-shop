"use client";

import Image from "next/image";
import { Minus, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Product } from "@/types";
import { canAddToCart, formatPrice } from "@/data/products";
import { useCartStore } from "@/store/cartStore";
import { useCompareStore } from "@/store/compareStore";
import { useToastStore } from "@/store/toastStore";

interface ProductModalProps {
  product: Product;
  onClose: () => void;
}

export default function ProductModal({ product, onClose }: ProductModalProps) {
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const showToast = useToastStore((s) => s.show);
  const toggleCompare = useCompareStore((s) => s.toggle);
  const comparing = useCompareStore((s) => s.has(product.id));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setQuantity((q) => Math.min(99, q + 1));
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setQuantity((q) => Math.max(1, q - 1));
      }
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const handleAdd = () => {
    if (!canAddToCart(product)) {
      showToast("제철 한정 상품은 시즌 오픈 후 담을 수 있습니다");
      return;
    }
    addItem(product, quantity);
    showToast(`${product.name} ${quantity}개를 담았습니다`, {
      label: "장바구니",
      onClick: () => openCart(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-0 animate-overlay-in sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div
        className="flex w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl modal-sheet animate-sheet-up sm:rounded-2xl sm:animate-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="relative aspect-[16/10] w-full">
            <Image
              src={product.image}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 672px) 100vw, 672px"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="모달 닫기"
              className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70"
            >
              <X className="h-5 w-5" />
            </button>
            {product.badge && (
              <span className="absolute left-3 top-3 rounded bg-deep-red px-2.5 py-1 text-xs font-bold text-white">
                {product.badge}
              </span>
            )}
          </div>

          <div className="px-4 py-5 sm:px-7 sm:py-6">
            <p className="text-xs font-medium text-forest-green">
              {product.category}
            </p>
            <h3
              id="product-modal-title"
              className="mt-1 text-xl font-bold break-keep text-foreground sm:text-2xl"
            >
              {product.name}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {product.detailDescription}
            </p>
            <p className="mt-4 text-2xl font-bold text-deep-red">
              {formatPrice(product.price)}
            </p>
            <p className="mt-2 hidden text-[11px] text-muted sm:block">
              Esc로 닫기 · ↑↓로 수량 조절
            </p>

            <dl className="mt-6 grid gap-3 rounded-xl bg-warm-beige/70 p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-semibold text-foreground">당도</dt>
                <dd className="mt-0.5 text-muted">{product.brix}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">크기</dt>
                <dd className="mt-0.5 text-muted">{product.size}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">보관법</dt>
                <dd className="mt-0.5 text-muted">{product.storage}</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">배송 안내</dt>
                <dd className="mt-0.5 text-muted">{product.shipping}</dd>
              </div>
            </dl>

            {/* desktop controls */}
            <div className="mt-6 hidden gap-3 sm:flex sm:items-center">
              <div className="flex items-center justify-between rounded-lg border border-border sm:w-36">
                <button
                  type="button"
                  aria-label="수량 감소"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-11 w-11 items-center justify-center text-foreground transition-colors hover:bg-warm-beige"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-8 text-center text-sm font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="수량 증가"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="flex h-11 w-11 items-center justify-center text-foreground transition-colors hover:bg-warm-beige"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="flex h-11 flex-1 items-center justify-center rounded-lg bg-deep-red text-sm font-semibold text-white transition-colors hover:bg-deep-red-dark"
              >
                장바구니 담기 · {formatPrice(product.price * quantity)}
              </button>
            </div>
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
              className={`mt-3 hidden h-10 w-full items-center justify-center rounded-lg text-sm font-semibold sm:flex ${
                comparing
                  ? "bg-forest-green/10 text-forest-green"
                  : "border border-border text-muted hover:bg-warm-beige"
              }`}
            >
              {comparing ? "비교 중 · 빼기" : "비교함에 담기"}
            </button>
            <div className="h-24 sm:hidden" />
          </div>
        </div>

        {/* mobile sticky CTA */}
        <div className="border-t border-border bg-white px-4 py-3 sm:hidden safe-pb">
          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-lg border border-border">
              <button
                type="button"
                aria-label="수량 감소"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-11 w-11 items-center justify-center"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-8 text-center text-sm font-semibold">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="수량 증가"
                onClick={() => setQuantity((q) => q + 1)}
                className="flex h-11 w-11 items-center justify-center"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={handleAdd}
              className="flex h-12 flex-1 items-center justify-center rounded-lg bg-deep-red text-sm font-semibold text-white"
            >
              담기 · {formatPrice(product.price * quantity)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
