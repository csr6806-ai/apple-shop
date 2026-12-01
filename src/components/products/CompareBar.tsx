"use client";

import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { formatPrice } from "@/data/products";
import { useCompareStore } from "@/store/compareStore";

export default function CompareBar() {
  const [mounted, setMounted] = useState(false);
  const ids = useCompareStore((s) => s.ids);
  const getProducts = useCompareStore((s) => s.getProducts);
  const toggle = useCompareStore((s) => s.toggle);
  const clear = useCompareStore((s) => s.clear);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || ids.length === 0) return null;

  const products = getProducts();

  return (
    <div className="fixed inset-x-0 bottom-0 z-[45] border-t border-border bg-white/95 px-4 py-3 shadow-lg backdrop-blur safe-pb">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3">
        <p className="text-xs font-semibold text-foreground">
          상품 비교 ({products.length}/2)
        </p>
        <ul className="flex min-w-0 flex-1 gap-2 overflow-x-auto">
          {products.map((product) => (
            <li
              key={product.id}
              className="flex shrink-0 items-center gap-2 rounded-lg border border-border bg-cream px-2 py-1.5"
            >
              <div className="relative h-9 w-9 overflow-hidden rounded bg-warm-beige">
                <Image
                  src={product.image}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="36px"
                />
              </div>
              <div className="min-w-0">
                <p className="max-w-[8rem] truncate text-[11px] font-semibold">
                  {product.name}
                </p>
                <p className="text-[11px] text-deep-red">
                  {formatPrice(product.price)}
                </p>
              </div>
              <button
                type="button"
                aria-label="비교에서 제거"
                onClick={() => toggle(product.id)}
                className="rounded-full p-1 text-muted hover:bg-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
        {products.length === 2 && (
          <div className="flex gap-3 text-[11px] text-muted">
            <span>
              당도 {products[0].brix} vs {products[1].brix}
            </span>
            <span>
              {products[0].weight} vs {products[1].weight}
            </span>
          </div>
        )}
        <div className="flex gap-2">
          <Link
            href="/compare"
            className="inline-flex h-9 items-center rounded-lg bg-deep-red px-3 text-xs font-semibold text-white"
          >
            비교표 보기
          </Link>
          {products.map((p) => (
            <Link
              key={p.id}
              href={`/products/${p.id}`}
              className="hidden h-9 items-center rounded-lg border border-border px-3 text-xs font-semibold sm:inline-flex"
            >
              보기
            </Link>
          ))}
          <button
            type="button"
            onClick={() => clear()}
            className="h-9 rounded-lg border border-border px-3 text-xs font-semibold text-muted"
          >
            비우기
          </button>
        </div>
      </div>
    </div>
  );
}
