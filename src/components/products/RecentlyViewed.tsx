"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice, getProductById } from "@/data/products";
import type { Product } from "@/types";

const KEY = "apple-shop-recent-products-v1";

function readIds(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function trackProductView(productId: string) {
  try {
    const ids = readIds().filter((id) => id !== productId);
    ids.unshift(productId);
    localStorage.setItem(KEY, JSON.stringify(ids.slice(0, 8)));
  } catch {
    /* ignore */
  }
}

export default function RecentlyViewed({
  excludeId,
}: {
  excludeId?: string;
}) {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const ids = readIds().filter((id) => id !== excludeId);
    setProducts(
      ids
        .map((id) => getProductById(id))
        .filter((p): p is Product => Boolean(p))
        .slice(0, 4),
    );
  }, [excludeId]);

  if (products.length === 0) return null;

  return (
    <section className="mt-14 border-t border-border pt-10">
      <p className="text-xs font-semibold tracking-wide text-forest-green">
        이어서 보기
      </p>
      <h2 className="mt-1 text-lg font-bold text-foreground">최근 본 상품</h2>
      <p className="mt-1 text-xs text-muted">
        방금 살펴본 사과를 바로 다시 열어보세요.
      </p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <li key={product.id}>
            <Link
              href={`/products/${product.id}`}
              className="flex gap-3 border border-border bg-white p-2 transition-colors hover:bg-warm-beige/40"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden bg-warm-beige">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="64px"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {product.name}
                </p>
                <p className="mt-1 text-xs font-bold text-deep-red">
                  {formatPrice(product.price)}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
