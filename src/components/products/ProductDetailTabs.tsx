"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/types";
import ProductReviews from "@/components/products/ProductReviews";

type TabId = "detail" | "reviews" | "shipping";

const TABS: { id: TabId; label: string }[] = [
  { id: "detail", label: "상세 설명" },
  { id: "reviews", label: "구매 후기" },
  { id: "shipping", label: "배송·보관" },
];

function isTabId(value: string): value is TabId {
  return TABS.some((t) => t.id === value);
}

export default function ProductDetailTabs({ product }: { product: Product }) {
  const [tab, setTab] = useState<TabId>("detail");

  useEffect(() => {
    const fromHash = window.location.hash.replace(/^#/, "");
    if (isTabId(fromHash)) setTab(fromHash);
  }, []);

  const selectTab = (id: TabId) => {
    setTab(id);
    const url = `${window.location.pathname}${window.location.search}#${id}`;
    window.history.replaceState(null, "", url);
  };

  return (
    <section id="product-tabs" className="mt-14 scroll-mt-24 border-t border-border pt-10">
      <div
        role="tablist"
        aria-label="상품 정보"
        className="flex gap-1 overflow-x-auto border-b border-border"
      >
        {TABS.map((item) => {
          const selected = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              id={`pdp-tab-${item.id}`}
              aria-controls={`pdp-panel-${item.id}`}
              onClick={() => selectTab(item.id)}
              className={`shrink-0 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
                selected
                  ? "border-deep-red text-deep-red"
                  : "border-transparent text-muted hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div
        id="pdp-panel-detail"
        role="tabpanel"
        aria-labelledby="pdp-tab-detail"
        hidden={tab !== "detail"}
        className="pt-6"
      >
        {tab === "detail" && (
          <div className="max-w-3xl space-y-3 text-sm leading-7 text-muted">
            <p className="text-foreground">{product.detailDescription}</p>
            <dl className="grid gap-3 rounded-xl border border-border bg-white p-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted">당도</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {product.brix}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">구성</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {product.size}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">중량</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {product.weight}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">카테고리</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {product.category}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </div>

      <div
        id="pdp-panel-reviews"
        role="tabpanel"
        aria-labelledby="pdp-tab-reviews"
        hidden={tab !== "reviews"}
        className="pt-2"
      >
        {tab === "reviews" && (
          <div className="-mt-10">
            <ProductReviews productName={product.name} />
          </div>
        )}
      </div>

      <div
        id="pdp-panel-shipping"
        role="tabpanel"
        aria-labelledby="pdp-tab-shipping"
        hidden={tab !== "shipping"}
        className="pt-6"
      >
        {tab === "shipping" && (
          <div className="max-w-3xl space-y-4 text-sm leading-relaxed text-muted">
            <div className="rounded-xl border border-border bg-white p-4">
              <p className="font-semibold text-foreground">배송 안내</p>
              <p className="mt-2">{product.shipping}</p>
              <p className="mt-2">
                신선 과일 특성상 기상·택배사 사정에 따라 1~2일 지연될 수 있습니다.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-white p-4">
              <p className="font-semibold text-foreground">보관 방법</p>
              <p className="mt-2">{product.storage}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
