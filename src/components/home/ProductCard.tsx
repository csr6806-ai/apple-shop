"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/types";
import { AVAILABILITY_LABEL, formatPrice } from "@/data/products";
import { useCartStore } from "@/store/cartStore";
import { useCompareStore } from "@/store/compareStore";
import { useToastStore } from "@/store/toastStore";
import { useWishlistStore } from "@/store/wishlistStore";

import HighlightText from "@/components/ui/HighlightText";

interface ProductCardProps {
  product: Product;
  onOpen: (product: Product) => void;
  highlightQuery?: string;
}

export default function ProductCard({
  product,
  onOpen,
  highlightQuery = "",
}: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const showToast = useToastStore((s) => s.show);
  const toggleWish = useWishlistStore((s) => s.toggle);
  const wished = useWishlistStore((s) => s.has(product.id));
  const toggleCompare = useCompareStore((s) => s.toggle);
  const comparing = useCompareStore((s) => s.has(product.id));
  const [imgLoaded, setImgLoaded] = useState(false);

  return (
    <article className="group flex flex-col overflow-hidden border border-border bg-white transition-shadow hover:shadow-md focus-within:border-forest-green/50 focus-within:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-warm-beige">
        {!imgLoaded && (
          <div className="skeleton absolute inset-0" aria-hidden />
        )}
        <Link href={`/products/${product.id}`} className="absolute inset-0 z-[1]">
          <span className="sr-only">{product.name} 상세 보기</span>
        </Link>
        <Image
          src={product.image}
          alt={product.name}
          fill
          className={`object-cover transition-[transform,opacity] duration-500 group-hover:scale-105 ${
            imgLoaded ? "opacity-100" : "opacity-0"
          }`}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
          onLoad={() => setImgLoaded(true)}
        />
        <div className="absolute left-3 top-3 z-[2] flex flex-col gap-1">
          {product.badge && (
            <span
              className={`rounded px-2 py-1 text-[11px] font-bold text-white ${
                product.badge === "BEST" ? "bg-deep-red" : "bg-forest-green"
              }`}
            >
              {product.badge}
            </span>
          )}
          {product.availability && product.availability !== "in_stock" && (
            <span
              className={`rounded px-2 py-1 text-[11px] font-bold ${
                product.availability === "seasonal"
                  ? "bg-amber-700 text-white"
                  : "bg-white/95 text-deep-red"
              }`}
            >
              {AVAILABILITY_LABEL[product.availability]}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            const next = !wished;
            toggleWish(product.id);
            showToast(
              next ? "찜 목록에 추가했습니다" : "찜을 해제했습니다",
              next
                ? { label: "찜 보기", href: "/wishlist" }
                : null,
            );
          }}
          aria-label={wished ? "찜 해제" : "찜하기"}
          aria-pressed={wished}
          className={`absolute right-3 top-3 z-[2] flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-forest-green ${
            wished ? "text-deep-red" : "text-muted"
          }`}
        >
          <Heart className={`h-4 w-4 ${wished ? "fill-current" : ""}`} />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onOpen(product);
          }}
          className="absolute bottom-3 left-1/2 z-[2] hidden -translate-x-1/2 rounded-full border border-border bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-foreground opacity-0 shadow-sm transition group-hover:opacity-100 focus:opacity-100 focus-visible:ring-2 focus-visible:ring-forest-green sm:inline-flex"
        >
          빠른 보기
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <button
          type="button"
          onClick={() => onOpen(product)}
          className="rounded text-left outline-none focus-visible:ring-2 focus-visible:ring-forest-green focus-visible:ring-offset-2"
        >
          <h3 className="text-base font-bold leading-snug break-keep text-foreground transition-colors group-hover:text-deep-red">
            <HighlightText text={product.name} query={highlightQuery} />
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
            {product.shortDescription}
          </p>
        </button>

        <div className="mt-auto pt-4">
          <p className="text-lg font-bold text-deep-red">
            {formatPrice(product.price)}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link
              href={`/products/${product.id}`}
              className="flex h-11 items-center justify-center rounded-lg border border-border text-sm font-semibold text-foreground hover:bg-warm-beige"
            >
              상세보기
            </Link>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                addItem(product, 1);
                showToast(`${product.name}을(를) 담았습니다`, {
                  label: "장바구니",
                  onClick: () => openCart(),
                });
              }}
              className="flex h-11 items-center justify-center rounded-lg border border-deep-red bg-white text-sm font-semibold text-deep-red transition-colors hover:bg-deep-red hover:text-white"
            >
              담기
            </button>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const wasComparing = comparing;
              const result = toggleCompare(product.id);
              if (!result.ok) {
                showToast(result.message || "비교에 실패했습니다");
                return;
              }
              showToast(
                wasComparing
                  ? "비교함에서 제거했습니다"
                  : "비교함에 담았습니다 (최대 2개)",
              );
            }}
            className={`mt-2 h-9 w-full rounded-lg text-xs font-semibold ${
              comparing
                ? "bg-forest-green/10 text-forest-green"
                : "border border-border text-muted hover:bg-warm-beige hover:text-foreground"
            }`}
          >
            {comparing ? "비교 중 · 빼기" : "비교하기"}
          </button>
        </div>
      </div>
    </article>
  );
}
