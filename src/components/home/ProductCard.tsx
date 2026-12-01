"use client";

import Image from "next/image";
import type { Product } from "@/types";
import { formatPrice } from "@/data/products";
import { useCartStore } from "@/store/cartStore";

interface ProductCardProps {
  product: Product;
  onOpen: (product: Product) => void;
}

export default function ProductCard({ product, onOpen }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);

  return (
    <article className="group flex flex-col overflow-hidden border border-border bg-white transition-shadow hover:shadow-md">
      <button
        type="button"
        onClick={() => onOpen(product)}
        className="relative aspect-[4/3] w-full overflow-hidden text-left"
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
        />
        {product.badge && (
          <span
            className={`absolute left-3 top-3 rounded px-2 py-1 text-[11px] font-bold text-white ${
              product.badge === "BEST" ? "bg-deep-red" : "bg-forest-green"
            }`}
          >
            {product.badge}
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col p-4">
        <button
          type="button"
          onClick={() => onOpen(product)}
          className="text-left"
        >
          <h3 className="text-base font-bold leading-snug break-keep text-foreground transition-colors group-hover:text-deep-red">
            {product.name}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
            {product.shortDescription}
          </p>
        </button>

        <div className="mt-auto pt-4">
          <p className="text-lg font-bold text-deep-red">
            {formatPrice(product.price)}
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              addItem(product, 1);
            }}
            className="mt-3 flex h-11 w-full items-center justify-center rounded-lg border border-deep-red bg-white text-sm font-semibold text-deep-red transition-colors hover:bg-deep-red hover:text-white active:bg-deep-red active:text-white"
          >
            장바구니 담기
          </button>
        </div>
      </div>
    </article>
  );
}
