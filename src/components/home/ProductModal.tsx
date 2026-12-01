"use client";

import Image from "next/image";
import { Minus, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Product } from "@/types";
import { formatPrice } from "@/data/products";
import { useCartStore } from "@/store/cartStore";

interface ProductModalProps {
  product: Product;
  onClose: () => void;
}

export default function ProductModal({ product, onClose }: ProductModalProps) {
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const handleAdd = () => {
    addItem(product, quantity);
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
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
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
            className="absolute right-3 top-3 rounded-full bg-black/50 p-2 text-white transition-colors hover:bg-black/70"
          >
            <X className="h-5 w-5" />
          </button>
          {product.badge && (
            <span className="absolute left-3 top-3 rounded bg-deep-red px-2.5 py-1 text-xs font-bold text-white">
              {product.badge}
            </span>
          )}
        </div>

        <div className="px-5 py-6 sm:px-7">
          <p className="text-xs font-medium text-forest-green">{product.category}</p>
          <h3
            id="product-modal-title"
            className="mt-1 text-xl font-bold text-foreground sm:text-2xl"
          >
            {product.name}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {product.detailDescription}
          </p>
          <p className="mt-4 text-2xl font-bold text-deep-red">
            {formatPrice(product.price)}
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

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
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
        </div>
      </div>
    </div>
  );
}
