"use client";

import Link from "next/link";
import { CheckCircle2, Gift, Home, Package } from "lucide-react";
import { useEffect, useState } from "react";
import { BANK_ACCOUNT, paymentLabels } from "@/data/payments";
import { formatPrice } from "@/data/products";
import CopyTextButton from "@/components/ui/CopyTextButton";
import PageShareButton from "@/components/ui/PageShareButton";
import type { OrderCompleteInfo } from "@/types";

export default function OrderCompletePage() {
  const [order, setOrder] = useState<OrderCompleteInfo | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem("apple-shop-last-order");
    if (raw) {
      try {
        setOrder(JSON.parse(raw) as OrderCompleteInfo);
      } catch {
        setOrder(null);
      }
    }
    setHydrated(true);
  }, []);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center text-muted sm:px-6">
        주문 정보를 확인하는 중...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-foreground">주문 정보가 없습니다</h1>
        <p className="mt-3 text-sm text-muted">
          정상적인 주문 절차를 통해 접근해 주세요.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex h-11 items-center gap-2 rounded-lg bg-deep-red px-6 text-sm font-semibold text-white hover:bg-deep-red-dark"
        >
          <Home className="h-4 w-4" />
          홈으로 돌아가기
        </Link>
      </div>
    );
  }

  const arrival = new Date();
  arrival.setDate(arrival.getDate() + 3);
  const arrivalLabel = arrival.toLocaleDateString("ko-KR", {
    month: "long",
    day: "numeric",
    weekday: "short",
  });

  const isBank = order.paymentMethod === "bank";

  return (
    <div className="bg-cream px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-xl border border-border bg-white p-6 text-center sm:p-10">
        <CheckCircle2
          className="mx-auto h-14 w-14 animate-[badge-pop_0.5s_ease] text-forest-green"
          strokeWidth={1.5}
        />
        <h1 className="mt-4 animate-fade-up text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {order.isGift ? "선물 주문이 완료되었습니다" : "주문이 완료되었습니다"}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {order.isGift
            ? isBank
              ? "입금 확인 후 메시지 카드와 함께 받는 분께 보내드립니다."
              : "메시지 카드와 함께 받는 분께 정성껏 포장해 보내드리겠습니다."
            : isBank
              ? "입금이 확인되면 바로 수확·포장 후 발송해 드립니다."
              : "결제가 접수되었습니다. 신선한 사과를 정성껏 포장해 보내드리겠습니다."}
        </p>

        <div className="mt-8 space-y-3 rounded-xl bg-warm-beige/70 p-5 text-left text-sm">
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted">주문 번호</span>
            <span className="inline-flex items-center gap-2 font-semibold text-foreground">
              {order.orderNumber}
              <CopyTextButton value={order.orderNumber} label="번호 복사" />
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-muted">결제 수단</span>
            <span className="font-medium text-foreground">
              {paymentLabels[order.paymentMethod]}
              {order.cardInstallment
                ? ` · ${
                    order.cardInstallment === "0"
                      ? "일시불"
                      : `${order.cardInstallment}개월`
                  }`
                : ""}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-muted">주문 수량</span>
            <span className="font-medium text-foreground">
              {order.itemCount}개
            </span>
          </div>
          <div className="flex justify-between gap-4 border-t border-border pt-3">
            <span className="text-muted">결제 금액</span>
            <span className="font-bold text-deep-red">
              {formatPrice(order.totalAmount)}
            </span>
          </div>
        </div>

        {isBank && (
          <div className="mt-5 rounded-xl border border-deep-red/20 bg-deep-red/5 p-5 text-left">
            <p className="text-sm font-bold text-deep-red">입금 계좌 안내</p>
            <p className="mt-2 text-sm leading-relaxed text-foreground">
              {BANK_ACCOUNT.bank} {BANK_ACCOUNT.account}
              <br />
              예금주: {BANK_ACCOUNT.holder}
            </p>
            {order.depositorName && (
              <p className="mt-2 text-sm text-foreground">
                입금자명:{" "}
                <span className="font-semibold">{order.depositorName}</span>
              </p>
            )}
            <p className="mt-2 text-xs text-muted">
              입금자명은 주문 시 입력하신 성함과 동일해야 빠른 확인이 가능합니다.
            </p>
          </div>
        )}

        <div className="mt-5 flex items-start gap-3 rounded-xl border border-border p-4 text-left">
          <Package className="mt-0.5 h-5 w-5 shrink-0 text-forest-green" />
          <div>
            <p className="text-sm font-semibold text-foreground">예상 배송 일정</p>
            <p className="mt-1 text-sm text-muted">
              당일·익일 발송 후 평균 2~3일 소요
              <br />
              예상 도착:{" "}
              <span className="font-medium text-foreground">{arrivalLabel}</span>{" "}
              전후
            </p>
          </div>
        </div>

        {order.isGift && (
          <div className="mt-5 rounded-xl border border-forest-green/30 bg-forest-green/5 p-5 text-left">
            <p className="flex items-center gap-2 text-sm font-bold text-forest-green">
              <Gift className="h-4 w-4" />
              선물 포장 안내
            </p>
            {order.recipientName && (
              <p className="mt-2 text-sm text-foreground">
                받는 분:{" "}
                <span className="font-semibold">{order.recipientName}</span>
              </p>
            )}
            {order.giftMessage && (
              <p className="mt-2 text-sm leading-relaxed text-foreground">
                카드 문구: “{order.giftMessage}”
              </p>
            )}
            <p className="mt-2 text-xs text-muted">
              가격표·영수증은 동봉하지 않으며, 선물 박스로 포장합니다.
            </p>
          </div>
        )}

        {(order.couponCode || order.discountAmount) && (
          <p className="mt-4 text-sm text-forest-green">
            쿠폰 {order.couponCode}
            {order.discountAmount
              ? ` · ${formatPrice(order.discountAmount)} 할인 적용`
              : ""}
          </p>
        )}

        <div className="mt-6 rounded-xl border border-border bg-cream/50 p-4 text-left">
          <p className="text-xs font-semibold tracking-wide text-forest-green">
            다음 단계
          </p>
          <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-sm text-foreground">
            <li>
              주문번호{" "}
              <strong className="font-semibold">{order.orderNumber}</strong>를
              저장해 두세요.
            </li>
            {isBank && (
              <li>
                안내 계좌로 입금하면 출고가 시작됩니다.
              </li>
            )}
            <li>
              <Link
                href={`/order-track?order=${encodeURIComponent(order.orderNumber)}`}
                className="font-semibold text-deep-red underline-offset-2 hover:underline"
              >
                배송 조회
              </Link>
              에서 진행 상태를 확인하세요.
            </li>
            <li>
              궁금한 점은{" "}
              <Link
                href="/support"
                className="font-semibold underline-offset-2 hover:underline"
              >
                고객센터
              </Link>
              ·{" "}
              <Link
                href="/support/inquiry"
                className="font-semibold underline-offset-2 hover:underline"
              >
                이메일 문의
              </Link>
              로 남겨 주세요.
            </li>
            <li>
              예상 도착일(
              <span className="font-semibold">{arrivalLabel}</span>)을 캘린더에
              표시해 두면 수령 준비가 편합니다.
            </li>
          </ol>
        </div>

        <div className="mt-6 flex justify-center">
          <PageShareButton
            title={`주문 ${order.orderNumber} 완료`}
            text="부부워커 사과 주문이 완료되었습니다."
          />
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <Link
            href={`/order-track?order=${encodeURIComponent(order.orderNumber)}`}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-border text-sm font-semibold text-foreground hover:bg-warm-beige"
          >
            <Package className="h-4 w-4" />
            배송 조회하기
          </Link>
          <Link
            href="/"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-deep-red text-sm font-semibold text-white transition-colors hover:bg-deep-red-dark"
          >
            <Home className="h-4 w-4" />
            홈으로 돌아가기
          </Link>
        </div>
      </div>
    </div>
  );
}
