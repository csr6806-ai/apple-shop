"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="bg-cream px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-lg border border-border bg-white p-8 text-center">
        <p className="text-sm font-semibold tracking-wide text-deep-red">ERROR</p>
        <h1 className="mt-2 text-2xl font-bold text-foreground">
          잠시 문제가 발생했습니다
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          새로고침 후에도 계속되면 고객센터로 문의해 주세요.
          {error.digest ? (
            <span className="mt-2 block text-xs text-muted">
              참고 코드: {error.digest}
            </span>
          ) : null}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 items-center rounded-lg bg-deep-red px-5 text-sm font-semibold text-white"
          >
            다시 시도
          </button>
          <Link
            href="/"
            className="inline-flex h-11 items-center rounded-lg border border-border px-5 text-sm font-semibold"
          >
            홈으로
          </Link>
          <Link
            href="/support"
            className="inline-flex h-11 items-center rounded-lg border border-border px-5 text-sm font-semibold"
          >
            고객센터
          </Link>
        </div>
      </div>
    </div>
  );
}
