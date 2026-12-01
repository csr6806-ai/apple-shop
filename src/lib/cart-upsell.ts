import { products } from "@/data/products";
import type { Product } from "@/types";

/** 무료배송 잔액에 맞춰 담기 좋은 소액 상품 추천 */
export function getFreeShippingUpsells(
  cartProductIds: string[],
  remaining: number,
  limit = 3,
): Product[] {
  if (remaining <= 0) return [];

  const inCart = new Set(cartProductIds);
  const candidates = products
    .filter((p) => !inCart.has(p.id))
    .filter((p) => p.price <= remaining * 1.35 || p.price <= 35000)
    .sort((a, b) => {
      // 잔액에 가까운 상품 우선, 그다음 저가
      const da = Math.abs(a.price - remaining);
      const db = Math.abs(b.price - remaining);
      if (da !== db) return da - db;
      return a.price - b.price;
    });

  const picked: Product[] = [];
  const categories = new Set<string>();
  for (const p of candidates) {
    if (picked.length >= limit) break;
    if (categories.has(p.category) && picked.length >= 2) continue;
    picked.push(p);
    categories.add(p.category);
  }
  return picked;
}
