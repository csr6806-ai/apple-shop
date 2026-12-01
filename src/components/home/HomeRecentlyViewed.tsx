"use client";

import RecentlyViewed from "@/components/products/RecentlyViewed";

/** 홈 하단용 — 최근 본 상품이 있을 때만 노출 */
export default function HomeRecentlyViewed() {
  return (
    <div className="bg-cream px-4 pb-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <RecentlyViewed />
      </div>
    </div>
  );
}
