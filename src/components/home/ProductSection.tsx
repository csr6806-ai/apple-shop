"use client";

import { useMemo, useState } from "react";
import { PRODUCT_CATEGORIES, products } from "@/data/products";
import type { Product } from "@/types";
import ProductCard from "./ProductCard";
import ProductModal from "./ProductModal";

export default function ProductSection() {
  const [selected, setSelected] = useState<Product | null>(null);
  const [category, setCategory] =
    useState<(typeof PRODUCT_CATEGORIES)[number]>("전체");

  const filtered = useMemo(() => {
    if (category === "전체") return products;
    return products.filter((p) => p.category === category);
  }, [category]);

  return (
    <section id="products" className="scroll-mt-20 bg-warm-beige/40 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="text-sm font-semibold tracking-wide text-deep-red">
              사과 상품 목록
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              산지에서 고른 오늘의 사과
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              정품·가정용·선물세트까지. 용도에 맞게 고르고 상세에서 수량과 당도를
              확인해 보세요.
            </p>
          </div>
          <p className="text-sm text-muted">{filtered.length}개 상품</p>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {PRODUCT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`h-10 rounded-full px-4 text-sm font-semibold transition-colors ${
                category === cat
                  ? "bg-deep-red text-white"
                  : "border border-border bg-white text-foreground hover:bg-warm-beige"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((product) => (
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
