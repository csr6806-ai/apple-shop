"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { PRODUCT_CATEGORIES, products } from "@/data/products";
import type { Product } from "@/types";
import ProductCard from "@/components/home/ProductCard";
import ProductModal from "@/components/home/ProductModal";

type SortKey = "recommend" | "price-asc" | "price-desc" | "name";

interface ProductCatalogProps {
  heading?: string;
  showSearch?: boolean;
}

export default function ProductCatalog({
  heading = "산지에서 고른 오늘의 사과",
  showSearch = true,
}: ProductCatalogProps) {
  const [selected, setSelected] = useState<Product | null>(null);
  const [category, setCategory] =
    useState<(typeof PRODUCT_CATEGORIES)[number]>("전체");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("recommend");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) => {
      if (category !== "전체" && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.detailDescription.toLowerCase().includes(q) ||
        p.weight.toLowerCase().includes(q)
      );
    });

    list = [...list];
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name, "ko"));
    if (sort === "recommend") {
      list.sort((a, b) => {
        const score = (p: Product) =>
          (p.badge === "BEST" ? 2 : 0) + (p.badge === "추천" ? 1 : 0);
        return score(b) - score(a);
      });
    }
    return list;
  }, [category, query, sort]);

  return (
    <section id="products" className="scroll-mt-20">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <p className="text-sm font-semibold tracking-wide text-deep-red">
            사과 상품 목록
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {heading}
          </h2>
        </div>
        <p className="text-sm text-muted">{filtered.length}개 상품</p>
      </div>

      {showSearch && (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <label className="relative block flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="상품명·키워드 검색 (예: 선물, 부사, 10kg)"
              className="h-11 w-full rounded-lg border border-border bg-white pl-9 pr-3 text-sm outline-none focus:border-forest-green"
            />
          </label>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="h-11 rounded-lg border border-border bg-white px-3 text-sm"
          >
            <option value="recommend">추천순</option>
            <option value="price-asc">낮은 가격순</option>
            <option value="price-desc">높은 가격순</option>
            <option value="name">이름순</option>
          </select>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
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

      {filtered.length === 0 ? (
        <div className="mt-10 border border-border bg-white px-6 py-12 text-center">
          <p className="text-sm font-semibold text-foreground">
            검색 결과가 없습니다
          </p>
          <p className="mt-2 text-sm text-muted">
            다른 키워드로 찾거나 카테고리를 「전체」로 바꿔 보세요.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("전체");
              setSort("recommend");
            }}
            className="mt-5 inline-flex h-10 items-center rounded-lg bg-deep-red px-4 text-sm font-semibold text-white"
          >
            필터 초기화
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpen={setSelected}
            />
          ))}
        </div>
      )}

      {selected && (
        <ProductModal product={selected} onClose={() => setSelected(null)} />
      )}
    </section>
  );
}
