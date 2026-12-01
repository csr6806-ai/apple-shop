"use client";

import { useState } from "react";
import type { Product } from "@/types";
import ProductCard from "@/components/home/ProductCard";
import ProductModal from "@/components/home/ProductModal";

export default function RelatedProducts({ products }: { products: Product[] }) {
  const [selected, setSelected] = useState<Product | null>(null);
  if (products.length === 0) return null;

  return (
    <section className="mt-16 border-t border-border pt-12">
      <h2 className="text-xl font-bold text-foreground">함께 보면 좋은 상품</h2>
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
