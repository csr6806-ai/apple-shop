"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageShareButton from "@/components/ui/PageShareButton";
import { formatPrice } from "@/data/products";
import { useCartStore } from "@/store/cartStore";
import { useCompareStore } from "@/store/compareStore";
import { useToastStore } from "@/store/toastStore";
import { useWishlistStore } from "@/store/wishlistStore";
import type { Product } from "@/types";

type WishSort = "recent" | "price-asc" | "price-desc" | "name";

export default function WishlistPage() {
  const [mounted, setMounted] = useState(false);
  const [sort, setSort] = useState<WishSort>("recent");
  const [confirmClear, setConfirmClear] = useState(false);
  const ids = useWishlistStore((s) => s.ids);
  const getProducts = useWishlistStore((s) => s.getProducts);
  const toggle = useWishlistStore((s) => s.toggle);
  const clear = useWishlistStore((s) => s.clear);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const toggleCompare = useCompareStore((s) => s.toggle);
  const comparingIds = useCompareStore((s) => s.ids);
  const showToast = useToastStore((s) => s.show);

  useEffect(() => {
    setMounted(true);
  }, []);

  const products = useMemo(() => {
    if (!mounted) return [] as Product[];
    const list = [...getProducts()];
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name, "ko"));
    // recent: keep wishlist store order (ids order via getProducts)
    return list;
  }, [mounted, getProducts, sort, ids]);

  const addAll = () => {
    if (products.length === 0) return;
    for (const product of products) addItem(product, 1, { keepOpen: true });
    showToast(`${products.length}개 상품을 장바구니에 담았습니다`, {
      label: "장바구니",
      onClick: () => openCart(),
    });
  };

  const handleClear = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    clear();
    setConfirmClear(false);
    showToast("찜 목록을 모두 비웠습니다");
  };

  return (
    <div className="bg-cream px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <Breadcrumbs
          items={[
            { label: "홈", href: "/" },
            { label: "찜 목록" },
          ]}
        />
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold tracking-wide text-deep-red">
                찜 목록
              </p>
              <PageShareButton
                title="부부워커 사과 찜 목록"
                text="관심 있는 사과를 모아 두었습니다."
              />
            </div>
            <h1 className="mt-2 text-3xl font-bold text-foreground">관심 상품</h1>
            <p className="mt-3 text-sm text-muted">
              하트로 담아 둔 상품입니다. 장바구니로 바로 옮길 수 있어요.
            </p>
          </div>
          {mounted && products.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as WishSort)}
                aria-label="찜 목록 정렬"
                className="h-11 rounded-lg border border-border bg-white px-3 text-sm"
              >
                <option value="recent">담은 순</option>
                <option value="price-asc">낮은 가격순</option>
                <option value="price-desc">높은 가격순</option>
                <option value="name">이름순</option>
              </select>
              {comparingIds.length > 0 && (
                <Link
                  href="/compare"
                  className="inline-flex h-11 items-center rounded-lg border border-forest-green px-4 text-sm font-semibold text-forest-green"
                >
                  비교함 보기 ({comparingIds.length})
                </Link>
              )}
              <button
                type="button"
                onClick={addAll}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-deep-red px-4 text-sm font-semibold text-white hover:bg-deep-red-dark"
              >
                <ShoppingBag className="h-4 w-4" />
                전체 장바구니 담기
              </button>
              <button
                type="button"
                onClick={handleClear}
                className={`inline-flex h-11 items-center rounded-lg border px-4 text-sm font-semibold ${
                  confirmClear
                    ? "border-deep-red bg-deep-red/10 text-deep-red"
                    : "border-border text-muted hover:text-foreground"
                }`}
              >
                {confirmClear ? "정말 전체 삭제" : "전체 삭제"}
              </button>
              {confirmClear && (
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="h-11 px-2 text-xs font-semibold text-muted underline"
                >
                  취소
                </button>
              )}
            </div>
          )}
        </div>

        {!mounted ? (
          <ul className="mt-8 space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <li
                key={i}
                className="flex gap-4 border border-border bg-white p-4"
              >
                <div className="h-20 w-20 shrink-0 skeleton" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-40 max-w-full skeleton rounded" />
                  <div className="h-4 w-24 skeleton rounded" />
                </div>
              </li>
            ))}
          </ul>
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
                    <p className="mt-1 text-sm font-semibold text-deep-red">
                      {formatPrice(product.price)}
                    </p>
                    <p className="mt-1 line-clamp-1 text-xs text-muted">
                      {product.shortDescription}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      addItem(product, 1);
                      showToast(`${product.name}을(를) 담았습니다`, {
                        label: "장바구니",
                        onClick: () => openCart(),
                      });
                    }}
                    className="h-10 rounded-lg bg-deep-red px-4 text-sm font-semibold text-white"
                  >
                    장바구니
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const wasComparing = comparingIds.includes(product.id);
                      const result = toggleCompare(product.id);
                      if (!result.ok) {
                        showToast(result.message || "비교에 실패했습니다");
                        return;
                      }
                      showToast(
                        wasComparing
                          ? "비교함에서 제거했습니다"
                          : "비교함에 담았습니다",
                        wasComparing
                          ? null
                          : { label: "비교표", href: "/compare" },
                      );
                    }}
                    className={`h-10 rounded-lg px-4 text-sm font-semibold ${
                      comparingIds.includes(product.id)
                        ? "bg-forest-green/10 text-forest-green"
                        : "border border-border"
                    }`}
                  >
                    {comparingIds.includes(product.id) ? "비교 중" : "비교"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      toggle(product.id);
                      showToast("찜을 해제했습니다");
                    }}
                    className="h-10 rounded-lg border border-border px-4 text-sm font-semibold"
                  >
                    삭제
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {mounted && products.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
            <p className="text-xs text-muted">총 {products.length}개 상품</p>
            <p className="font-semibold text-foreground">
              합계{" "}
              <span className="text-deep-red">
                {formatPrice(
                  products.reduce((sum, p) => sum + p.price, 0),
                )}
              </span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
