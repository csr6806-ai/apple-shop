"use client";

import Image from "next/image";
import { Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import {
  formatPrice,
  PRODUCT_CATEGORIES,
  products,
} from "@/data/products";
import { useCartStore } from "@/store/cartStore";
import { useCompareStore } from "@/store/compareStore";
import { useToastStore } from "@/store/toastStore";

export default function CartAddPanel({
  defaultOpen = false,
}: {
  defaultOpen?: boolean;
}) {
  const items = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const toggleCompare = useCompareStore((s) => s.toggle);
  const comparingIds = useCompareStore((s) => s.ids);
  const showToast = useToastStore((s) => s.show);
  const [open, setOpen] = useState(defaultOpen);
  const [category, setCategory] = useState<(typeof PRODUCT_CATEGORIES)[number]>(
    "전체",
  );
  const [query, setQuery] = useState("");
  const [addedId, setAddedId] = useState<string | null>(null);

  const inCart = useMemo(
    () => new Set(items.map((item) => item.product.id)),
    [items],
  );

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== "전체" && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  return (
    <div className="border-t border-border bg-cream/80">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 text-left sm:px-5"
      >
        <span className="text-sm font-bold text-foreground">
          장바구니에 상품 추가
          <span className="ml-2 text-xs font-medium text-muted">
            {list.length}개
          </span>
        </span>
        <Plus
          className={`h-4 w-4 text-forest-green transition-transform ${
            open ? "rotate-45" : ""
          }`}
        />
      </button>

      {open && (
        <div className="space-y-3 px-4 pb-4 sm:px-5">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="상품명 검색"
              className="h-10 w-full rounded-lg border border-border bg-white pl-9 pr-3 text-sm outline-none focus:border-forest-green"
            />
          </label>

          <div className="flex gap-1.5 overflow-x-auto pb-0.5">
            {PRODUCT_CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  category === c
                    ? "bg-forest-green text-white"
                    : "border border-border bg-white text-foreground"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <ul className="max-h-56 space-y-2 overflow-y-auto overscroll-contain">
            {list.length === 0 ? (
              <li className="py-6 text-center text-xs text-muted">
                검색 결과가 없습니다.
              </li>
            ) : (
              list.map((product) => {
                const already = inCart.has(product.id);
                return (
                  <li
                    key={product.id}
                    className="flex items-center gap-2.5 rounded-lg border border-border bg-white p-2"
                  >
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded bg-warm-beige">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-cover"
                        sizes="48px"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-xs font-semibold text-foreground">
                        {product.name}
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-deep-red">
                        {formatPrice(product.price)}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          addItem(product, 1, { keepOpen: true });
                          setAddedId(product.id);
                          window.setTimeout(() => setAddedId(null), 1200);
                        }}
                        className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${
                          addedId === product.id
                            ? "bg-forest-green text-white"
                            : already
                              ? "border border-forest-green text-forest-green"
                              : "bg-deep-red text-white"
                        }`}
                      >
                        {addedId === product.id
                          ? "담김"
                          : already
                            ? "+1"
                            : "담기"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const was = comparingIds.includes(product.id);
                          const result = toggleCompare(product.id);
                          if (!result.ok) {
                            showToast(result.message || "비교 실패");
                            return;
                          }
                          showToast(
                            was ? "비교함에서 제거" : "비교함에 담음",
                            was ? null : { label: "비교표", href: "/compare" },
                          );
                        }}
                        className={`rounded-lg px-2 py-1 text-[10px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-forest-green ${
                          comparingIds.includes(product.id)
                            ? "bg-forest-green/10 text-forest-green"
                            : "border border-border text-muted"
                        }`}
                      >
                        비교
                      </button>
                    </div>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
