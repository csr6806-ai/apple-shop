"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { FREE_SHIPPING_THRESHOLD, formatPrice } from "@/data/products";

const KEY = "apple-shop-announce-v1-dismissed";

export default function AnnouncementBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) === "1") return;
    } catch {
      /* show */
    }
    setVisible(true);
  }, []);

  if (!visible) return null;

  return (
    <div className="relative border-b border-forest-green/20 bg-forest-green text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-3 px-10 py-2 text-center text-xs sm:text-sm">
        <p>
          <span className="font-semibold">
            {formatPrice(FREE_SHIPPING_THRESHOLD)} 이상 무료배송
          </span>
          <span className="opacity-90">
            {" "}
            · 평일 오후 2시 이전 주문 당일 발송 목표
          </span>
          {" · "}
          <Link href="/products" className="underline underline-offset-2">
            사과 쇼핑하기
          </Link>
          <span className="opacity-80"> · </span>
          <Link href="/gifts" className="underline underline-offset-2">
            선물세트
          </Link>
        </p>
      </div>
      <button
        type="button"
        aria-label="안내 닫기"
        onClick={() => {
          setVisible(false);
          try {
            localStorage.setItem(KEY, "1");
          } catch {
            /* ignore */
          }
        }}
        className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full hover:bg-white/10"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
