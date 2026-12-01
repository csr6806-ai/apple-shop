"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useCartStore } from "@/store/cartStore";

function FailInner() {
  const searchParams = useSearchParams();
  const openCart = useCartStore((s) => s.openCart);
  const order = searchParams.get("order");

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center bg-cream px-4 py-20 text-center">
      <p className="text-sm font-semibold tracking-wide text-deep-red">결제 실패</p>
      <h1 className="mt-2 text-2xl font-bold text-foreground">
        결제를 완료하지 못했습니다
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        카카오페이 결제가 완료되지 않았습니다.
        {order ? (
          <>
            <br />
            주문번호 {order}는 입금대기 상태일 수 있으니, 중복 결제 전 고객센터로
            문의해 주세요.
          </>
        ) : null}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        <Link
          href="/checkout"
          className="inline-flex h-11 items-center rounded-lg bg-deep-red px-6 text-sm font-semibold text-white hover:bg-deep-red-dark"
        >
          다시 결제하기
        </Link>
        <button
          type="button"
          onClick={() => openCart()}
          className="inline-flex h-11 items-center rounded-lg border border-border bg-white px-6 text-sm font-semibold hover:bg-warm-beige"
        >
          장바구니 열기
        </button>
        <Link
          href="/support"
          className="inline-flex h-11 items-center rounded-lg border border-border bg-white px-6 text-sm font-semibold hover:bg-warm-beige"
        >
          고객센터
        </Link>
      </div>
    </div>
  );
}

export default function KakaoPayFailPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-20 text-center text-muted">
          확인 중...
        </div>
      }
    >
      <FailInner />
    </Suspense>
  );
}
