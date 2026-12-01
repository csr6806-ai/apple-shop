"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { formatPrice } from "@/data/products";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";

export default function WishlistPage() {
  const [mounted, setMounted] = useState(false);
  const ids = useWishlistStore((s) => s.ids);
  const getProducts = useWishlistStore((s) => s.getProducts);
  const toggle = useWishlistStore((s) => s.toggle);
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    setMounted(true);
  }, []);

  const products = mounted ? getProducts() : [];

  return (
    <div className="bg-cream px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-semibold tracking-wide text-deep-red">찜 목록</p>
        <h1 className="mt-2 text-3xl font-bold text-foreground">관심 상품</h1>
        <p className="mt-3 text-sm text-muted">
          하트로 담아 둔 상품입니다. 장바구니로 바로 옮길 수 있어요.
        </p>

        {!mounted ? (
          <p className="mt-10 text-sm text-muted">불러오는 중...</p>
        ) : products.length === 0 ? (
          <div className="mt-10 border border-border bg-white px-6 py-16 text-center">
            <Heart className="mx-auto h-10 w-10 text-muted" />
            <p className="mt-4 text-base font-semibold text-foreground">
              아직 찜한 상품이 없습니다
            </p>
            <p className="mt-2 text-sm text-muted">
              마음에 드는 사과에 하트를 눌러 보세요. 나중에 한곳에 모아볼 수
              있어요.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Link
                href="/products"
                className="inline-flex h-11 items-center rounded-lg bg-deep-red px-5 text-sm font-semibold text-white"
              >
                상품 보러가기
              </Link>
              <Link
                href="/gifts"
                className="inline-flex h-11 items-center rounded-lg border border-border px-5 text-sm font-semibold"
              >
                선물추천 보기
              </Link>
            </div>
          </div>
        ) : (
          <ul className="mt-8 divide-y divide-border border border-border bg-white">
            {products.map((product) => (
              <li
                key={product.id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="flex gap-4">
                  <Link
                    href={`/products/${product.id}`}
                    className="relative h-20 w-20 shrink-0 overflow-hidden bg-warm-beige"
                  >
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </Link>
                  <div>
                    <Link
                      href={`/products/${product.id}`}
                      className="text-sm font-bold text-foreground hover:text-deep-red"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-1 text-sm text-deep-red font-semibold">
                      {formatPrice(product.price)}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => addItem(product, 1)}
                    className="h-10 rounded-lg bg-deep-red px-4 text-sm font-semibold text-white"
                  >
                    장바구니
                  </button>
                  <button
                    type="button"
                    onClick={() => toggle(product.id)}
                    className="h-10 rounded-lg border border-border px-4 text-sm font-semibold"
                  >
                    삭제
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {mounted && ids.length > 0 && (
          <p className="mt-4 text-xs text-muted">총 {ids.length}개 상품</p>
        )}
      </div>
    </div>
  );
}
