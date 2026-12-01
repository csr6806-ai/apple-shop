"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useCartStore } from "@/store/cartStore";
import type { OrderCompleteInfo } from "@/types";

type ConfirmState =
  | { status: "loading" }
  | { status: "ok"; orderNumber: string }
  | { status: "error"; message: string };

function TossSuccessInner() {
  const search = useSearchParams();
  const router = useRouter();
  const finishCheckout = useCartStore((s) => s.finishCheckout);
  const [state, setState] = useState<ConfirmState>({ status: "loading" });

  useEffect(() => {
    const paymentKey = search.get("paymentKey") || "";
    const orderId = search.get("orderId") || "";
    const amount = Number(search.get("amount") || 0);

    if (!paymentKey || !orderId || !amount) {
      setState({
        status: "error",
        message: "결제 승인에 필요한 정보가 없습니다.",
      });
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const res = await fetch("/api/payments/toss/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paymentKey, orderId, amount }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          message?: string;
          orderNumber?: string;
          order?: OrderCompleteInfo;
        };
        if (cancelled) return;
        if (!res.ok || !data.ok) {
          setState({
            status: "error",
            message: data.message || "결제 승인에 실패했습니다.",
          });
          return;
        }
        if (data.order) {
          sessionStorage.setItem(
            "apple-shop-last-order",
            JSON.stringify(data.order),
          );
        }
        finishCheckout();
        setState({
          status: "ok",
          orderNumber: data.orderNumber || orderId,
        });
      } catch {
        if (!cancelled) {
          setState({
            status: "error",
            message: "네트워크 오류로 결제 확인에 실패했습니다.",
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [search, finishCheckout]);

  useEffect(() => {
    if (state.status === "ok") {
      const t = window.setTimeout(() => {
        router.replace("/order-complete");
      }, 600);
      return () => window.clearTimeout(t);
    }
  }, [state, router]);

  if (state.status === "loading") {
    return (
      <main className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <p className="text-sm font-semibold text-foreground">결제 승인 중…</p>
        <p className="mt-2 text-sm text-muted">
          창을 닫지 말고 잠시만 기다려 주세요.
        </p>
      </main>
    );
  }

  if (state.status === "error") {
    return (
      <main className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <h1 className="text-2xl font-bold text-foreground">결제 승인 실패</h1>
        <p className="mt-3 text-sm text-muted">{state.message}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/checkout"
            className="inline-flex h-11 items-center rounded-lg bg-deep-red px-5 text-sm font-semibold text-white"
          >
            결제 다시 시도
          </Link>
          <Link
            href="/cart"
            className="inline-flex h-11 items-center rounded-lg border border-border px-5 text-sm font-semibold text-foreground"
          >
            장바구니
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <h1 className="text-2xl font-bold text-foreground">결제가 완료되었습니다</h1>
      <p className="mt-3 text-sm text-muted">
        주문번호 {state.orderNumber} · 완료 페이지로 이동합니다.
      </p>
    </main>
  );
}

export default function TossSuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[50vh] max-w-lg items-center justify-center px-4">
          <p className="text-sm text-muted">결제 확인 중…</p>
        </main>
      }
    >
      <TossSuccessInner />
    </Suspense>
  );
}
