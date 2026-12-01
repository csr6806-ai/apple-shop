"use client";

import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/types";
import ProductCard from "@/components/home/ProductCard";
import ProductModal from "@/components/home/ProductModal";
import { useCompareStore } from "@/store/compareStore";

export default function RelatedProducts({ products }: { products: Product[] }) {
  const [selected, setSelected] = useState<Product | null>(null);
  const compareCount = useCompareStore((s) => s.ids.length);
  if (products.length === 0) return null;

  return (
    <section className="mt-16 border-t border-border pt-12">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-foreground">함께 보면 좋은 상품</h2>
          <p className="mt-1 text-xs text-muted">
            「비교하기」로 최대 2개까지 나란히 볼 수 있습니다.
          </p>
        </div>
        {compareCount > 0 && (
          <Link
            href="/compare"
            className="text-xs font-semibold text-forest-green underline-offset-2 hover:underline"
          >
            비교함 보기 ({compareCount})
          </Link>
        )}
      </div>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onOpen={setSelected}
          />
        ))}
      </div>
      {selected && (
        <ProductModal product={selected} onClose={() => setSelected(null)} />
      )}
    </section>
  );
}
