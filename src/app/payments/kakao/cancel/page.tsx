"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function CancelInner() {
  const searchParams = useSearchParams();
  const order = searchParams.get("order");

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 py-20 text-center">
      <h1 className="text-2xl font-bold text-foreground">결제를 취소했습니다</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        카카오페이 창에서 결제를 취소하셨습니다. 장바구니 상품은 그대로 유지됩니다.
        {order ? (
          <>
            <br />
            참고 주문번호: {order}
          </>
        ) : null}
      </p>
      <Link
        href="/checkout"
        className="mt-8 inline-flex h-11 items-center rounded-lg bg-deep-red px-6 text-sm font-semibold text-white"
      >
        주문서로 돌아가기
      </Link>
    </div>
  );
}

export default function KakaoPayCancelPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-20 text-center text-muted">
          확인 중...
        </div>
      }
    >
      <CancelInner />
    </Suspense>
  );
}
