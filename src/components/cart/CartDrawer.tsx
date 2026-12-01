"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useEffect } from "react";
import {
  FREE_SHIPPING_THRESHOLD,
  formatPrice,
  SHIPPING_FEE,
} from "@/data/products";
import { getFreeShippingUpsells } from "@/lib/cart-upsell";
import { useCartStore } from "@/store/cartStore";

export default function CartDrawer() {
  const isOpen = useCartStore((s) => s.isOpen);
  const items = useCartStore((s) => s.items);
  const closeCart = useCartStore((s) => s.closeCart);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const addItem = useCartStore((s) => s.addItem);
  const subtotal = useCartStore((s) =>
    s.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
  );
  const shippingFee =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal + shippingFee;
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70]">
      <button
        type="button"
        aria-label="장바구니 닫기"
        className="absolute inset-0 bg-black/45 animate-overlay-in"
        onClick={closeCart}
      />

      <aside className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl animate-drawer-in drawer-height sm:max-w-md">
        <div className="flex items-center justify-between border-b border-border px-4 py-3 sm:px-5 sm:py-4 safe-pt">
          <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
            <ShoppingBag className="h-5 w-5" />
            장바구니
          </h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="닫기"
            className="flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-warm-beige"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <ShoppingBag className="h-12 w-12 text-border" />
            <p className="mt-4 text-sm text-muted">
              장바구니가 비어 있습니다.
              <br />
              맛있는 사과를 담아보세요.
            </p>
            <button
              type="button"
              onClick={closeCart}
              className="mt-6 min-h-11 rounded-lg bg-deep-red px-5 py-2.5 text-sm font-semibold text-white hover:bg-deep-red-dark"
            >
              쇼핑 계속하기
            </button>
          </div>
        ) : (
          <>
            <div className="border-b border-border bg-warm-beige/50 px-4 py-4 sm:px-5">
              {remaining > 0 ? (
                <p className="text-sm leading-relaxed text-foreground">
                  <span className="font-semibold text-deep-red">
                    {formatPrice(FREE_SHIPPING_THRESHOLD)}
                  </span>{" "}
                  이상 구매 시 무료배송!
                  <br />
                  현재{" "}
                  <span className="font-semibold">{formatPrice(remaining)}</span>{" "}
                  더 담으면 무료배송
                </p>
              ) : (
                <p className="text-sm font-semibold text-forest-green">
                  무료배송 조건을 달성했습니다!
                </p>
              )}
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-border">
                <div
                  className="h-full rounded-full bg-forest-green transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              {remaining > 0 && (
                <div className="mt-3 space-y-2">
                  <p className="text-xs font-semibold text-foreground">
                    무료배송까지 이 상품 어때요?
                  </p>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {getFreeShippingUpsells(
                      items.map((i) => i.product.id),
                      remaining,
                    ).map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => addItem(product, 1)}
                        className="min-w-[140px] shrink-0 rounded-lg border border-border bg-white p-2 text-left hover:border-forest-green"
                      >
                        <div className="relative h-16 w-full overflow-hidden rounded bg-warm-beige">
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            className="object-cover"
                            sizes="140px"
                          />
                        </div>
                        <p className="mt-1 line-clamp-2 text-[11px] font-medium leading-snug">
                          {product.name}
                        </p>
                        <p className="mt-0.5 text-xs font-bold text-deep-red">
                          {formatPrice(product.price)} · 담기
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <ul className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
              {items.map((item) => (
                <li key={item.product.id} className="flex gap-3">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-warm-beige">
                    <Image
                      src={item.product.image}
                      alt={item.product.name}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold leading-snug text-foreground">
                        {item.product.name}
                      </p>
                      <button
                        type="button"
                        aria-label="상품 삭제"
                        onClick={() => removeItem(item.product.id)}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-warm-beige hover:text-foreground"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-1 text-sm text-deep-red">
                      {formatPrice(item.product.price)}
                    </p>
                    <div className="mt-2 flex w-fit items-center rounded-md border border-border">
                      <button
                        type="button"
                        aria-label="수량 감소"
                        onClick={() =>
                          updateQuantity(item.product.id, item.quantity - 1)
                        }
                        className="flex h-10 w-10 items-center justify-center hover:bg-warm-beige"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-8 text-center text-sm font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="수량 증가"
                        onClick={() =>
                          updateQuantity(item.product.id, item.quantity + 1)
                        }
                        className="flex h-10 w-10 items-center justify-center hover:bg-warm-beige"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-border px-4 py-4 sm:px-5 safe-pb">
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">총 상품 금액</dt>
                  <dd className="font-medium">{formatPrice(subtotal)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">배송비</dt>
                  <dd className="font-medium">
                    {shippingFee === 0 ? "무료" : formatPrice(shippingFee)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 border-t border-border pt-2 text-base">
                  <dt className="font-bold">최종 결제 예정 금액</dt>
                  <dd className="shrink-0 font-bold text-deep-red">
                    {formatPrice(total)}
                  </dd>
                </div>
              </dl>

              <Link
                href="/checkout"
                onClick={closeCart}
                className="mt-4 flex h-12 items-center justify-center rounded-lg bg-deep-red text-sm font-semibold text-white transition-colors hover:bg-deep-red-dark"
              >
                주문하기
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
