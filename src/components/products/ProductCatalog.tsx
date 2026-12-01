"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { PRODUCT_CATEGORIES, products } from "@/data/products";
import type { Product } from "@/types";
import ProductCard from "@/components/home/ProductCard";
import ProductModal from "@/components/home/ProductModal";

type SortKey = "recommend" | "price-asc" | "price-desc" | "name";
type Category = (typeof PRODUCT_CATEGORIES)[number];

interface ProductCatalogProps {
  heading?: string;
  showSearch?: boolean;
}

function isCategory(value: string | null): value is Category {
  return Boolean(value && (PRODUCT_CATEGORIES as readonly string[]).includes(value));
}

function isSort(value: string | null): value is SortKey {
  return (
    value === "recommend" ||
    value === "price-asc" ||
    value === "price-desc" ||
    value === "name"
  );
}

function ProductCatalogInner({
  heading = "산지에서 고른 오늘의 사과",
  showSearch = true,
}: ProductCatalogProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [selected, setSelected] = useState<Product | null>(null);
  const [category, setCategory] = useState<Category>(() =>
    isCategory(searchParams.get("cat")) ? (searchParams.get("cat") as Category) : "전체",
  );
  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [sort, setSort] = useState<SortKey>(() =>
    isSort(searchParams.get("sort")) ? (searchParams.get("sort") as SortKey) : "recommend",
  );

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (category !== "전체") params.set("cat", category);
      if (sort !== "recommend") params.set("sort", sort);
      const next = params.toString();
      const current = searchParams.toString();
      if (next === current) return;
      router.replace(next ? `${pathname}?${next}` : pathname, {
        scroll: false,
      });
    }, 300);
    return () => window.clearTimeout(handle);
  }, [query, category, sort, pathname, router, searchParams]);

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

  const hasFilters =
    query.trim().length > 0 || category !== "전체" || sort !== "recommend";

  const clearFilters = () => {
    setQuery("");
    setCategory("전체");
    setSort("recommend");
  };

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
          <p className="mt-2 text-xs text-muted">
            관심 상품은 카드의 「비교하기」로 최대 2개까지 나란히 비교할 수
            있습니다.
          </p>
        </div>
        <p className="text-sm text-muted" aria-live="polite">
          {filtered.length}개 상품
          {hasFilters ? " · 필터 적용 중" : ""}
        </p>
      </div>

      {showSearch && (
        <div className="sticky top-14 z-20 -mx-4 mt-6 border-y border-border bg-cream/95 px-4 py-3 backdrop-blur-md sm:top-16 sm:mx-0 sm:rounded-xl sm:border sm:px-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative block flex-1">
              <span className="sr-only">상품 검색</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="상품명·키워드 검색 (예: 선물, 부사, 10kg)"
                className="h-11 w-full rounded-lg border border-border bg-white pl-9 pr-9 text-sm outline-none focus:border-forest-green"
              />
              {query && (
                <button
                  type="button"
                  aria-label="검색어 지우기"
                  onClick={() => setQuery("")}
                  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-warm-beige"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              aria-label="정렬"
              className="h-11 rounded-lg border border-border bg-white px-3 text-sm"
            >
              <option value="recommend">추천순</option>
              <option value="price-asc">낮은 가격순</option>
              <option value="price-desc">높은 가격순</option>
              <option value="name">이름순</option>
            </select>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {PRODUCT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={category === cat}
                className={`h-9 rounded-full px-3.5 text-sm font-semibold transition-all duration-200 ${
                  category === cat
                    ? "scale-[1.03] bg-deep-red text-white shadow-sm"
                    : "border border-border bg-white text-foreground hover:bg-warm-beige"
                }`}
              >
                {cat}
              </button>
            ))}
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="ml-auto h-9 rounded-full border border-border bg-white px-3 text-xs font-semibold text-muted hover:text-foreground"
              >
                필터 초기화
              </button>
            )}
          </div>
        </div>
      )}

      {!showSearch && (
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
      )}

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
            onClick={clearFilters}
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
              highlightQuery={query}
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

export default function ProductCatalog(props: ProductCatalogProps) {
  return (
    <Suspense
      fallback={
        <section className="scroll-mt-20">
          <div className="h-8 w-48 skeleton rounded" />
          <div className="mt-6 h-24 skeleton rounded-xl" />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-[4/3] skeleton rounded" />
            ))}
          </div>
        </section>
      }
    >
      <ProductCatalogInner {...props} />
    </Suspense>
  );
}
