"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { giftGuides } from "@/data/content";
import { formatPrice, getProductById } from "@/data/products";
import { useCartStore } from "@/store/cartStore";
import type { Product } from "@/types";
import ProductModal from "@/components/home/ProductModal";

export default function GiftsPage() {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const closeCart = useCartStore((s) => s.closeCart);
  const [selected, setSelected] = useState<Product | null>(null);

  return (
    <div className="bg-cream">
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <p className="text-sm font-semibold tracking-wide text-deep-red">
          선물추천
        </p>
        <h1 className="mt-2 text-3xl font-bold text-foreground sm:text-4xl">
          누구에게 보낼까요?
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-muted sm:text-base">
          상황별 추천 구성을 모아 두었습니다. 선물세트는 메시지 카드 동봉이
          가능합니다. 배송 요청사항에 문구를 남겨 주세요.
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {giftGuides.map((guide) => {
            const product = getProductById(guide.recommendProductId);
            if (!product) return null;
            return (
              <article
                key={guide.id}
                className="overflow-hidden border border-border bg-white"
              >
                <div className="relative aspect-[16/10]">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, 50vw"
                  />
                </div>
                <div className="p-5 sm:p-6">
                  <p className="text-xs font-semibold tracking-wide text-forest-green">
                    {guide.title}
                  </p>
                  <h2 className="mt-2 text-lg font-bold text-foreground">
                    {product.name}
                  </h2>
                  <p className="mt-2 text-sm text-muted">{guide.desc}</p>
                  <p className="mt-3 text-base font-bold text-deep-red">
                    {formatPrice(product.price)}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelected(product)}
                      className="inline-flex h-10 items-center rounded-lg bg-deep-red px-4 text-sm font-semibold text-white hover:bg-deep-red-dark"
                    >
                      상세·담기
                    </button>
                    <Link
                      href={`/products/${product.id}`}
                      className="inline-flex h-10 items-center rounded-lg border border-border px-4 text-sm font-semibold hover:bg-warm-beige"
                    >
                      상품 상세
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        addItem(product, 1);
                        closeCart();
                        router.push("/checkout?gift=1");
                      }}
                      className="inline-flex h-10 items-center rounded-lg border border-forest-green px-4 text-sm font-semibold text-forest-green hover:bg-warm-beige"
                    >
                      선물로 주문
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {selected && (
        <ProductModal product={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
