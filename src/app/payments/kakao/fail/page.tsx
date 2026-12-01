"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function FailInner() {
  const searchParams = useSearchParams();
  const order = searchParams.get("order");

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 py-20 text-center">
      <h1 className="text-2xl font-bold text-foreground">결제가 실패했습니다</h1>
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
          className="inline-flex h-11 items-center rounded-lg bg-deep-red px-6 text-sm font-semibold text-white"
        >
          다시 결제하기
        </Link>
        <Link
          href="/support"
          className="inline-flex h-11 items-center rounded-lg border border-border px-6 text-sm font-semibold"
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
