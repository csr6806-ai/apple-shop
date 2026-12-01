"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import TrackingStepper from "@/components/order/TrackingStepper";
import { formatPrice } from "@/data/products";
import { paymentLabels } from "@/data/payments";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { OrderRow } from "@/types";

function normalizePhone(value: string) {
  return value.replace(/\D/g, "");
}

export default function OrderTrackPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<OrderRow | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setOrder(null);

    if (!isSupabaseConfigured()) {
      setError("주문 조회를 위해 Supabase 연결이 필요합니다.");
      return;
    }

    const number = orderNumber.trim();
    const phoneDigits = normalizePhone(phone);
    if (!number || phoneDigits.length < 10) {
      setError("주문번호와 연락처를 정확히 입력해 주세요.");
      return;
    }

    setLoading(true);
    const { data, error: fetchError } = await getSupabase()
      .from("orders")
      .select("*")
      .eq("order_number", number)
      .limit(5);

    if (fetchError) {
      setError(fetchError.message || "조회에 실패했습니다.");
      setLoading(false);
      return;
    }

    const matched = ((data ?? []) as OrderRow[]).find(
      (row) =>
        normalizePhone(row.orderer_phone) === phoneDigits ||
        normalizePhone(row.recipient_phone) === phoneDigits,
    );

    if (!matched) {
      setError("일치하는 주문을 찾지 못했습니다. 주문번호·연락처를 확인해 주세요.");
      setLoading(false);
      return;
    }

    setOrder(matched);
    setLoading(false);
  };

  return (
    <div className="bg-cream px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-xl">
        <p className="text-sm font-semibold tracking-wide text-forest-green">
          주문·배송 조회
        </p>
        <h1 className="mt-2 text-3xl font-bold text-foreground">비회원 주문조회</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          주문 완료 시 안내된 주문번호와 주문자(또는 수령인) 연락처로 배송 상태를
          확인할 수 있습니다. 회원은{" "}
          <Link href="/mypage" className="font-semibold text-deep-red underline-offset-2 hover:underline">
            마이페이지
          </Link>
          에서도 조회 가능합니다.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-4 border border-border bg-white p-5 sm:p-6"
        >
          <label className="block text-sm font-medium">
            주문번호
            <input
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="예: BW-20261202-XXXX"
              required
              className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-3 outline-none focus:border-forest-green"
            />
          </label>
          <label className="block text-sm font-medium">
            연락처
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="010-0000-0000"
              required
              className="mt-2 w-full rounded-lg border border-border bg-cream px-3 py-3 outline-none focus:border-forest-green"
            />
          </label>
          {error && (
            <p className="rounded-lg bg-deep-red/10 px-3 py-2 text-sm text-deep-red">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="flex h-12 w-full items-center justify-center rounded-lg bg-forest-green text-sm font-semibold text-white hover:bg-forest-green-light disabled:opacity-60"
          >
            {loading ? "조회 중..." : "주문 조회하기"}
          </button>
        </form>

        {order && (
          <div className="mt-6 space-y-4 border border-border bg-white p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-foreground">
                  {order.order_number}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {new Date(order.created_at).toLocaleString("ko-KR")} ·{" "}
                  {paymentLabels[order.payment_method] ?? order.payment_method}
                </p>
              </div>
              <p className="text-sm font-bold text-deep-red">
                {formatPrice(order.total_amount)}
              </p>
            </div>
            <p className="text-sm text-muted">
              {order.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}
            </p>
            <TrackingStepper
              status={order.status}
              trackingNumber={order.tracking_number}
            />
          </div>
        )}
      </div>
    </div>
  );
}
