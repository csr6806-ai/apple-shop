"use client";

import { ShoppingBag } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { formatPrice } from "@/data/products";
import { useCartStore } from "@/store/cartStore";
import { useCompareStore } from "@/store/compareStore";

export default function CartResumeBanner() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const items = useCartStore((s) => s.items);
  const isOpen = useCartStore((s) => s.isOpen);
  const openCart = useCartStore((s) => s.openCart);
  const compareCount = useCompareStore((s) => s.ids.length);
  const subtotal = useCartStore((s) =>
    s.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  // PDP 모바일 sticky 결제바와 겹치지 않도록 상품 상세에서는 숨김
  const onProductDetail = /^\/products\/[^/]+$/.test(pathname);
  // 체크아웃·장바구니 성격 페이지에서도 불필요
  const hideOn =
    onProductDetail ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/order-complete");

  if (!mounted || isOpen || items.length === 0 || hideOn) return null;

  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const liftForCompare =
    compareCount > 0
      ? "bottom-[max(5.5rem,calc(var(--safe-bottom)+5rem))] lg:bottom-24"
      : "bottom-[max(1rem,var(--safe-bottom))] lg:bottom-6";

  return (
    <div
      className={`fixed inset-x-0 z-40 flex justify-center px-4 pointer-events-none ${liftForCompare}`}
    >
      <button
        type="button"
        onClick={openCart}
        className="pointer-events-auto inline-flex max-w-lg items-center gap-3 rounded-full border border-border bg-white px-4 py-3 shadow-lg"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-deep-red text-white">
          <ShoppingBag className="h-4 w-4" />
        </span>
        <span className="text-left text-sm">
          <span className="font-semibold text-foreground">
            담아둔 상품 {count}개
          </span>
          <span className="mt-0.5 block text-xs text-muted">
            {formatPrice(subtotal)} · 눌러서 이어서 주문
          </span>
        </span>
      </button>
    </div>
  );
}
