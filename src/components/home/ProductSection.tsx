"use client";

import { useState } from "react";
import { products } from "@/data/products";
import type { Product } from "@/types";
import ProductCard from "./ProductCard";
import ProductModal from "./ProductModal";

export default function ProductSection() {
  const [selected, setSelected] = useState<Product | null>(null);

  return (
    <section id="products" className="scroll-mt-20 bg-warm-beige/40 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-xl">
          <p className="text-sm font-semibold tracking-wide text-deep-red">
            사과 상품 목록
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            산지에서 고른 오늘의 사과
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            용도와 예산에 맞게 골라보세요. 카드를 누르면 상세 정보와 수량을 확인할
            수 있습니다.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpen={setSelected}
            />
          ))}
        </div>
      </div>

      {selected && (
        <ProductModal product={selected} onClose={() => setSelected(null)} />
      )}
    </section>
  );
}
