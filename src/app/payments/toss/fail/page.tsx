"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

function TossFailInner() {
  const search = useSearchParams();
  const code = search.get("code") || "";
  const message =
    search.get("message") || "결제가 취소되었거나 실패했습니다.";
  const order = search.get("order") || "";

  return (
    <main className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <h1 className="font-display text-2xl text-[var(--color-ink)]">결제를 완료하지 못했습니다</h1>
      <p className="mt-3 text-sm text-[var(--color-muted)]">{message}</p>
      {(code || order) && (
        <p className="mt-2 text-xs text-[var(--color-muted)]">
          {code ? `코드 ${code}` : null}
          {code && order ? " · " : null}
          {order ? `주문 ${order}` : null}
        </p>
      )}
      <p className="mt-4 max-w-sm text-xs leading-relaxed text-[var(--color-muted)]">
        입금대기 주문이 남아 있을 수 있습니다. 다시 결제하거나 고객센터로 문의해 주세요.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/checkout"
          className="rounded-full bg-[var(--color-accent)] px-5 py-2.5 text-sm font-semibold text-white"
        >
          결제 다시 시도
        </Link>
        <Link
          href="/mypage"
          className="rounded-full border border-[var(--color-line)] px-5 py-2.5 text-sm font-semibold text-[var(--color-ink)]"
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
          <p className="text-sm text-[var(--color-muted)]">불러오는 중…</p>
        </main>
      }
    >
      <TossFailInner />
    </Suspense>
  );
}
