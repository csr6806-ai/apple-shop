"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import CartAddPanel from "@/components/cart/CartAddPanel";
import CartSwipeRow from "@/components/cart/CartSwipeRow";
import {
  FREE_SHIPPING_THRESHOLD,
  formatPrice,
  products,
  SHIPPING_FEE,
} from "@/data/products";
import { getFreeShippingUpsells } from "@/lib/cart-upsell";
import { useCartStore } from "@/store/cartStore";
import { useToastStore } from "@/store/toastStore";
import type { CartItem } from "@/types";

export default function CartDrawer() {
  const isOpen = useCartStore((s) => s.isOpen);
  const items = useCartStore((s) => s.items);
  const selectedIds = useCartStore((s) => s.selectedIds);
  const closeCart = useCartStore((s) => s.closeCart);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const restoreItems = useCartStore((s) => s.restoreItems);
  const addItem = useCartStore((s) => s.addItem);
  const clearCart = useCartStore((s) => s.clearCart);
  const toggleSelect = useCartStore((s) => s.toggleSelect);
  const selectAll = useCartStore((s) => s.selectAll);
  const deselectAll = useCartStore((s) => s.deselectAll);
  const removeSelected = useCartStore((s) => s.removeSelected);
  const setCheckoutSelection = useCartStore((s) => s.setCheckoutSelection);
  const showToast = useToastStore((s) => s.show);

  const [qtyDrafts, setQtyDrafts] = useState<Record<string, string>>({});
  const [pendingClear, setPendingClear] = useState(false);
  const [pendingRemoveSelected, setPendingRemoveSelected] = useState(false);
  const qtyLockUntil = useRef(0);

  const bumpQuantity = (productId: string, next: number) => {
    const now = Date.now();
    if (now < qtyLockUntil.current) return;
    qtyLockUntil.current = now + 220;
    updateQuantity(productId, next);
  };

  const toastUndo = (snapshot: CartItem[], label: string) => {
    showToast(label, {
      label: "되돌리기",
      onClick: () => restoreItems(snapshot),
    });
  };

  const allSelected =
    items.length > 0 && selectedIds.length === items.length;
  const selectedCount = selectedIds.length;

  const selectedSubtotal = useMemo(
    () =>
      items
        .filter((item) => selectedIds.includes(item.product.id))
        .reduce(
          (sum, item) => sum + item.product.price * item.quantity,
          0,
        ),
    [items, selectedIds],
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0,
      ),
    [items],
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
    const closeBtn = document.getElementById("cart-drawer-close");
    closeBtn?.focus();
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, closeCart]);

  useEffect(() => {
    const next: Record<string, string> = {};
    for (const item of items) {
      next[item.product.id] = String(item.quantity);
    }
    setQtyDrafts(next);
  }, [items]);

  if (!isOpen) return null;

  const commitQty = (productId: string) => {
    const raw = qtyDrafts[productId];
    const n = Number.parseInt(raw ?? "1", 10);
    if (!Number.isFinite(n) || n < 1) {
      updateQuantity(productId, 1);
      return;
    }
    updateQuantity(productId, n);
  };

  const handleClearAll = () => {
    if (items.length === 0) return;
    if (!pendingClear) {
      setPendingClear(true);
      setPendingRemoveSelected(false);
      return;
    }
    const snapshot = [...items];
    clearCart();
    setPendingClear(false);
    toastUndo(snapshot, "장바구니를 비웠습니다");
  };

  const handleRemoveSelected = () => {
    if (selectedCount === 0) {
      showToast("삭제할 상품을 선택해 주세요");
      return;
    }
    if (!pendingRemoveSelected) {
      setPendingRemoveSelected(true);
      setPendingClear(false);
      return;
    }
    const snapshot = items.filter((item) =>
      selectedIds.includes(item.product.id),
    );
    const n = removeSelected();
    setPendingRemoveSelected(false);
    toastUndo(snapshot, `${n}개 상품을 삭제했습니다`);
  };

  const handleCheckoutSelected = () => {
    if (selectedCount === 0) {
      showToast("주문할 상품을 선택해 주세요");
      return;
    }
    setCheckoutSelection([...selectedIds]);
    closeCart();
  };

  const handleCheckoutAll = () => {
    setCheckoutSelection(null);
    closeCart();
  };

  return (
    <div className="fixed inset-0 z-[70]" role="presentation">
      <button
        type="button"
        aria-label="장바구니 닫기"
        className="absolute inset-0 bg-black/45 animate-overlay-in"
        onClick={closeCart}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl animate-drawer-in drawer-height sm:max-w-md"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3 sm:px-5 sm:py-4 safe-pt">
          <h2
            id="cart-drawer-title"
            className="flex items-center gap-2 text-lg font-bold text-foreground"
          >
            <ShoppingBag className="h-5 w-5" />
            장바구니
            {items.length > 0 && (
              <span className="text-sm font-medium text-muted">
                {items.reduce((s, i) => s + i.quantity, 0)}개
              </span>
            )}
          </h2>
          <button
            id="cart-drawer-close"
            type="button"
            onClick={closeCart}
            aria-label="닫기"
            className="flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-warm-beige"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="flex flex-col items-center px-6 py-10 text-center">
              <ShoppingBag className="h-12 w-12 text-border" />
              <p className="mt-4 text-sm font-semibold text-foreground">
                장바구니가 비어 있습니다
              </p>
              <p className="mt-1 text-sm text-muted">
                아래에서 바로 담거나, 상품 목록으로 이동해 보세요.
              </p>
              <Link
                href="/products"
                onClick={closeCart}
                className="mt-5 inline-flex h-10 items-center rounded-lg bg-deep-red px-4 text-sm font-semibold text-white"
              >
                상품 보러가기
              </Link>
            </div>
            <div className="border-t border-border px-4 py-3 sm:px-5">
              <p className="text-xs font-semibold text-foreground">추천 상품</p>
              <ul className="mt-2 grid grid-cols-2 gap-2">
                {products
                  .filter((p) => p.badge === "BEST" || p.badge === "추천")
                  .slice(0, 4)
                  .map((product) => (
                    <li key={product.id}>
                      <button
                        type="button"
                        onClick={() => {
                          addItem(product, 1, { keepOpen: true });
                          showToast(`${product.name}을(를) 담았습니다`);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg border border-border bg-white p-2 text-left hover:bg-warm-beige/50"
                      >
                        <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-warm-beige">
                          <Image
                            src={product.image}
                            alt=""
                            fill
                            className="object-cover"
                            sizes="40px"
                          />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[11px] font-semibold">
                            {product.name}
                          </span>
                          <span className="text-[11px] text-deep-red">
                            {formatPrice(product.price)}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
              </ul>
            </div>
            <div className="flex-1 overflow-y-auto">
              <CartAddPanel defaultOpen />
            </div>
            <div className="border-t border-border px-4 py-4 sm:px-5 safe-pb">
              <button
                type="button"
                onClick={closeCart}
                className="flex h-12 w-full items-center justify-center rounded-lg border border-border text-sm font-semibold hover:bg-warm-beige"
              >
                쇼핑 계속하기
              </button>
            </div>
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
                    ).map((product, index) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() =>
                          addItem(product, 1, { keepOpen: true })
                        }
                        style={{ animationDelay: `${index * 60}ms` }}
                        className="min-w-[140px] shrink-0 animate-fade-up rounded-lg border border-border bg-white p-2 text-left transition-transform hover:scale-[1.02] hover:border-forest-green"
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

            <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2.5 sm:px-5">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={() =>
                    allSelected ? deselectAll() : selectAll()
                  }
                  className="accent-forest-green"
                />
                전체선택 ({selectedCount}/{items.length})
              </label>
              <button
                type="button"
                onClick={handleRemoveSelected}
                className={`inline-flex h-8 items-center gap-1 rounded-md border px-2 text-[11px] font-semibold ${
                  pendingRemoveSelected
                    ? "border-deep-red bg-deep-red/10 text-deep-red"
                    : "border-border hover:bg-warm-beige"
                }`}
              >
                <Trash2 className="h-3 w-3" />
                {pendingRemoveSelected ? "정말 삭제" : "선택삭제"}
              </button>
              {pendingRemoveSelected && (
                <button
                  type="button"
                  onClick={() => setPendingRemoveSelected(false)}
                  className="text-[11px] font-semibold text-muted underline"
                >
                  취소
                </button>
              )}
              <button
                type="button"
                onClick={handleClearAll}
                className={`inline-flex h-8 items-center rounded-md border px-2 text-[11px] font-semibold ${
                  pendingClear
                    ? "border-deep-red bg-deep-red/10 text-deep-red"
                    : "border-border text-muted hover:bg-warm-beige hover:text-foreground"
                }`}
              >
                {pendingClear ? "정말 비우기" : "전체비우기"}
              </button>
              {pendingClear && (
                <button
                  type="button"
                  onClick={() => setPendingClear(false)}
                  className="text-[11px] font-semibold text-muted underline"
                >
                  취소
                </button>
              )}
            </div>

            <ul className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
              {items.map((item) => {
                const checked = selectedIds.includes(item.product.id);
                const deleteItem = () => {
                  const snapshot = [item];
                  removeItem(item.product.id);
                  toastUndo(snapshot, "상품을 삭제했습니다");
                };
                return (
                  <li key={item.product.id}>
                    <CartSwipeRow onDelete={deleteItem}>
                      <div className="flex gap-3 bg-white py-0.5">
                    <label className="mt-6 shrink-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSelect(item.product.id)}
                        className="accent-forest-green"
                        aria-label={`${item.product.name} 선택`}
                      />
                    </label>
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
                          onClick={deleteItem}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-warm-beige hover:text-foreground"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-1 text-sm text-deep-red">
                        {formatPrice(item.product.price)}
                        <span className="ml-2 text-xs text-muted">
                          합계{" "}
                          {formatPrice(item.product.price * item.quantity)}
                        </span>
                      </p>
                      <div className="mt-2 flex w-fit items-center rounded-md border border-border">
                        <button
                          type="button"
                          aria-label="수량 감소"
                          onClick={() =>
                            bumpQuantity(
                              item.product.id,
                              item.quantity - 1,
                            )
                          }
                          className="flex h-10 w-10 items-center justify-center hover:bg-warm-beige"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={99}
                          inputMode="numeric"
                          value={qtyDrafts[item.product.id] ?? item.quantity}
                          onChange={(e) =>
                            setQtyDrafts((prev) => ({
                              ...prev,
                              [item.product.id]: e.target.value.replace(
                                /[^\d]/g,
                                "",
                              ),
                            }))
                          }
                          onBlur={() => commitQty(item.product.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.currentTarget.blur();
                              return;
                            }
                            if (e.key === "ArrowUp") {
                              e.preventDefault();
                              updateQuantity(
                                item.product.id,
                                item.quantity + 1,
                              );
                              return;
                            }
                            if (e.key === "ArrowDown") {
                              e.preventDefault();
                              updateQuantity(
                                item.product.id,
                                item.quantity - 1,
                              );
                            }
                          }}
                          aria-label="수량 직접 입력"
                          className="h-10 w-12 border-x border-border bg-white text-center text-sm font-medium outline-none"
                        />
                        <button
                          type="button"
                          aria-label="수량 증가"
                          onClick={() =>
                            bumpQuantity(
                              item.product.id,
                              item.quantity + 1,
                            )
                          }
                          className="flex h-10 w-10 items-center justify-center hover:bg-warm-beige"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                      </div>
                    </CartSwipeRow>
                  </li>
                );
              })}
            </ul>

            <CartAddPanel />

            <div className="border-t border-border px-4 py-4 sm:px-5 safe-pb">
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">총 상품 금액</dt>
                  <dd className="font-medium">{formatPrice(subtotal)}</dd>
                </div>
                {selectedCount > 0 && selectedCount < items.length && (
                  <div className="flex justify-between gap-3 text-forest-green">
                    <dt>선택 상품 금액</dt>
                    <dd className="font-medium">
                      {formatPrice(selectedSubtotal)}
                    </dd>
                  </div>
                )}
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

              <div className="mt-4 grid gap-2">
                {selectedCount > 0 && selectedCount < items.length ? (
                  <>
                    <Link
                      href="/checkout"
                      onClick={handleCheckoutSelected}
                      className="flex h-12 items-center justify-center rounded-lg bg-deep-red text-sm font-semibold text-white transition-colors hover:bg-deep-red-dark"
                    >
                      선택 {selectedCount}개 주문하기
                    </Link>
                    <Link
                      href="/checkout"
                      onClick={handleCheckoutAll}
                      className="flex h-11 items-center justify-center rounded-lg border border-border text-sm font-semibold hover:bg-warm-beige"
                    >
                      전체 주문하기
                    </Link>
                  </>
                ) : (
                  <Link
                    href="/checkout"
                    onClick={handleCheckoutAll}
                    className="flex h-12 items-center justify-center rounded-lg bg-deep-red text-sm font-semibold text-white transition-colors hover:bg-deep-red-dark"
                  >
                    주문하기
                  </Link>
                )}
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
