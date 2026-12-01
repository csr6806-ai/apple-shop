"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useCartStore } from "@/store/cartStore";

function TossFailInner() {
  const search = useSearchParams();
  const openCart = useCartStore((s) => s.openCart);
  const code = search.get("code") || "";
  const message =
    search.get("message") || "결제가 취소되었거나 실패했습니다.";
  const order = search.get("order") || "";

  return (
    <main className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center bg-cream px-4 py-16 text-center">
      <p className="text-sm font-semibold tracking-wide text-deep-red">결제 실패</p>
      <h1 className="mt-2 text-2xl font-bold text-foreground">
        결제를 완료하지 못했습니다
      </h1>
      <p className="mt-3 text-sm text-muted">{message}</p>
      {(code || order) && (
        <p className="mt-2 text-xs text-muted">
          {code ? `코드 ${code}` : null}
          {code && order ? " · " : null}
          {order ? `주문 ${order}` : null}
        </p>
      )}
      <p className="mt-4 max-w-sm text-xs leading-relaxed text-muted">
        입금대기 주문이 남아 있을 수 있습니다. 장바구니에서 다시 결제하거나
        고객센터로 문의해 주세요.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/checkout"
          className="inline-flex h-11 items-center rounded-lg bg-deep-red px-5 text-sm font-semibold text-white hover:bg-deep-red-dark"
        >
          결제 다시 시도
        </Link>
        <button
          type="button"
          onClick={() => openCart()}
          className="inline-flex h-11 items-center rounded-lg border border-border bg-white px-5 text-sm font-semibold text-foreground hover:bg-warm-beige"
        >
          장바구니 열기
        </button>
        <Link
          href="/mypage"
          className="inline-flex h-11 items-center rounded-lg border border-border bg-white px-5 text-sm font-semibold text-foreground hover:bg-warm-beige"
        >
          주문 내역
        </Link>
      </div>
    </main>
  );
}

export default function TossFailPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[50vh] max-w-lg items-center justify-center px-4">
          <p className="text-sm text-muted">불러오는 중…</p>
        </main>
      }
    >
      <TossFailInner />
    </Suspense>
  );
}
