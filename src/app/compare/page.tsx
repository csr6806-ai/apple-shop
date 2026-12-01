"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { formatPrice, products as allProducts } from "@/data/products";
import { useCartStore } from "@/store/cartStore";
import { useCompareStore } from "@/store/compareStore";
import { useToastStore } from "@/store/toastStore";

const ROWS: { key: "price" | "brix" | "size" | "weight" | "category" | "shipping"; label: string }[] = [
  { key: "price", label: "가격" },
  { key: "brix", label: "당도" },
  { key: "size", label: "구성" },
  { key: "weight", label: "중량" },
  { key: "category", label: "카테고리" },
  { key: "shipping", label: "배송" },
];

export default function ComparePage() {
  const [mounted, setMounted] = useState(false);
  const ids = useCompareStore((s) => s.ids);
  const getProducts = useCompareStore((s) => s.getProducts);
  const clear = useCompareStore((s) => s.clear);
  const toggle = useCompareStore((s) => s.toggle);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const showToast = useToastStore((s) => s.show);

  useEffect(() => {
    setMounted(true);
  }, []);

  const products = mounted ? getProducts() : [];

  return (
    <div className="bg-cream px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-4xl">
        <Breadcrumbs
          items={[
            { label: "홈", href: "/" },
            { label: "사과구매", href: "/products" },
            { label: "상품 비교" },
          ]}
        />
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-foreground">상품 비교</h1>
            <p className="mt-2 text-sm text-muted">
              최대 2개까지 나란히 비교할 수 있습니다. 상품 카드의 「비교하기」로
              담아 주세요.
            </p>
          </div>
          {products.length > 0 && (
            <button
              type="button"
              onClick={() => clear()}
              className="h-10 rounded-lg border border-border px-3 text-sm font-semibold text-muted"
            >
              비교함 비우기
            </button>
          )}
        </div>

        {!mounted ? (
          <div className="mt-10 h-40 skeleton rounded-xl" />
        ) : products.length === 0 ? (
          <div className="mt-10 border border-border bg-white px-6 py-10 text-center">
            <p className="font-semibold text-foreground">비교할 상품이 없습니다</p>
            <p className="mt-2 text-sm text-muted">
              목록에서 관심 상품을 비교함에 담아 보세요.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex h-11 items-center rounded-lg bg-deep-red px-5 text-sm font-semibold text-white"
            >
              상품 보러가기
            </Link>
            <ul className="mx-auto mt-8 grid max-w-lg gap-2 text-left sm:grid-cols-2">
              {allProducts
                .filter((p) => p.badge === "BEST" || p.badge === "추천")
                .slice(0, 4)
                .map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => {
                        const result = toggle(p.id);
                        if (!result.ok) {
                          showToast(result.message || "비교 실패");
                          return;
                        }
                        showToast("비교함에 담았습니다");
                      }}
                      className="w-full rounded-lg border border-border px-3 py-2 text-left text-xs font-semibold hover:bg-warm-beige"
                    >
                      {p.name}
                      <span className="mt-0.5 block text-[11px] font-normal text-deep-red">
                        {formatPrice(p.price)} · 비교 담기
                      </span>
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        ) : (
          <div className="mt-8 overflow-x-auto border border-border bg-white">
            <table className="w-full min-w-[32rem] text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-cream/80">
                  <th className="px-4 py-3 font-semibold text-muted">항목</th>
                  {products.map((p) => (
                    <th key={p.id} className="px-4 py-3">
                      <div className="relative mx-auto h-20 w-28 overflow-hidden rounded bg-warm-beige">
                        <Image
                          src={p.image}
                          alt={p.name}
                          fill
                          className="object-cover"
                          sizes="112px"
                        />
                      </div>
                      <p className="mt-2 font-bold text-foreground">{p.name}</p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        <Link
                          href={`/products/${p.id}`}
                          className="rounded border border-border px-2 py-1 text-[11px] font-semibold"
                        >
                          상세
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            addItem(p, 1);
                            showToast(`${p.name}을(를) 담았습니다`, {
                              label: "장바구니",
                              onClick: () => openCart(),
                            });
                          }}
                          className="rounded bg-deep-red px-2 py-1 text-[11px] font-semibold text-white"
                        >
                          담기
                        </button>
                        <button
                          type="button"
                          onClick={() => toggle(p.id)}
                          className="rounded border border-border px-2 py-1 text-[11px] font-semibold text-muted"
                        >
                          제거
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row) => (
                  <tr key={row.key} className="border-b border-border">
                    <th className="px-4 py-3 font-semibold text-muted">
                      {row.label}
                    </th>
                    {products.map((p) => (
                      <td key={p.id} className="px-4 py-3 text-foreground">
                        {row.key === "price"
                          ? formatPrice(p.price)
                          : String(p[row.key])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {products.length === 1 && (
              <p className="px-4 py-3 text-xs text-muted">
                한 개 더 담으면 항목별 비교가 더 명확해집니다. ({ids.length}/2)
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
