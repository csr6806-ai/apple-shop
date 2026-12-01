"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useCartStore } from "@/store/cartStore";
import type { OrderCompleteInfo } from "@/types";

function KakaoSuccessInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const finishCheckout = useCartStore((s) => s.finishCheckout);
  const [message, setMessage] = useState("카카오페이 결제 승인 중...");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const pgToken = searchParams.get("pg_token");
    if (!pgToken) {
      setFailed(true);
      setMessage("결제 인증 토큰이 없습니다. 다시 시도해 주세요.");
      return;
    }

    let cancelled = false;
    async function approve() {
      try {
        const res = await fetch("/api/payments/kakao/approve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pg_token: pgToken }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          message?: string;
          order?: OrderCompleteInfo;
        };
        if (cancelled) return;
        if (!res.ok || !data.ok || !data.order) {
          setFailed(true);
          setMessage(data.message || "결제 승인에 실패했습니다.");
          return;
        }
        sessionStorage.setItem(
          "apple-shop-last-order",
          JSON.stringify(data.order),
        );
        finishCheckout();
        router.replace("/order-complete");
      } catch {
        if (!cancelled) {
          setFailed(true);
          setMessage("결제 승인 요청 중 오류가 발생했습니다.");
        }
      }
    }
    void approve();
    return () => {
      cancelled = true;
    };
  }, [searchParams, finishCheckout, router]);

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 py-20 text-center">
      <h1 className="text-2xl font-bold text-foreground">
        {failed ? "결제 승인 실패" : "결제 확인 중"}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">{message}</p>
      {failed && (
        <Link
          href="/checkout"
          className="mt-8 inline-flex h-11 items-center rounded-lg bg-deep-red px-6 text-sm font-semibold text-white"
        >
          주문서로 돌아가기
        </Link>
      )}
    </div>
  );
}

export default function KakaoPaySuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-20 text-center text-muted">
          결제 확인 중...
        </div>
      }
    >
      <KakaoSuccessInner />
    </Suspense>
  );
}
