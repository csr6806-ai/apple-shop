import { NextResponse } from "next/server";
import { confirmTossPayment } from "@/lib/toss-pay";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { OrderCompleteInfo, PaymentMethod } from "@/types";

interface ConfirmBody {
  paymentKey?: string;
  orderId?: string;
  amount?: number;
}

function parseMemoMeta(memo: string | null) {
  const text = memo || "";
  const isGift = text.includes("선물주문");
  const giftMatch = text.match(/카드문구:([^/]+)/);
  const couponMatch = text.match(/쿠폰:([A-Z0-9]+)/i);
  const discountMatch = text.match(/쿠폰:[A-Z0-9]+\(-([\d,]+)원\)/i);
  const installmentMatch = text.match(/할부:([^/]+)/);
  return {
    isGift,
    giftMessage: giftMatch?.[1]?.trim(),
    couponCode: couponMatch?.[1],
    discountAmount: discountMatch
      ? Number(discountMatch[1].replace(/,/g, "")) || undefined
      : undefined,
    cardInstallment: installmentMatch
      ? installmentMatch[1].includes("일시불")
        ? "0"
        : installmentMatch[1].replace(/개월/, "").trim()
      : undefined,
  };
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, message: "Supabase 환경변수가 필요합니다." },
      { status: 503 },
    );
  }

  const body = (await request.json()) as ConfirmBody;
  const paymentKey = body.paymentKey?.trim() || "";
  const orderId = body.orderId?.trim() || "";
  const amount = Number(body.amount) || 0;

  if (!paymentKey || !orderId || amount < 1) {
    return NextResponse.json(
      { ok: false, message: "paymentKey, orderId, amount가 필요합니다." },
      { status: 400 },
    );
  }

  const { data: order, error: orderError } = await getSupabase()
    .from("orders")
    .select(
      "order_number, total_amount, status, delivery_memo, payment_method, items, recipient_name",
    )
    .eq("order_number", orderId)
    .maybeSingle();

  if (orderError || !order) {
    return NextResponse.json(
      { ok: false, message: "주문을 찾을 수 없습니다." },
      { status: 404 },
    );
  }

  if (Number(order.total_amount) !== amount) {
    return NextResponse.json(
      { ok: false, message: "결제 금액이 주문 금액과 일치하지 않습니다." },
      { status: 400 },
    );
  }

  const meta = parseMemoMeta(order.delivery_memo);
  const itemCount = Array.isArray(order.items)
    ? order.items.reduce(
        (sum: number, item: { quantity?: number }) =>
          sum + (Number(item.quantity) || 0),
        0,
      )
    : 0;

  const orderInfo: OrderCompleteInfo = {
    orderNumber: order.order_number,
    paymentMethod: order.payment_method as PaymentMethod,
    totalAmount: Number(order.total_amount),
    itemCount,
    cardInstallment: meta.cardInstallment,
    couponCode: meta.couponCode,
    discountAmount: meta.discountAmount,
    isGift: meta.isGift || undefined,
    giftMessage: meta.giftMessage,
    recipientName: order.recipient_name,
  };

  if (
    order.status === "결제완료" ||
    order.status === "배송중" ||
    order.status === "배송완료"
  ) {
    return NextResponse.json({
      ok: true,
      alreadyConfirmed: true,
      orderNumber: order.order_number,
      order: orderInfo,
    });
  }

  const confirmed = await confirmTossPayment({ paymentKey, orderId, amount });
  if (!confirmed.ok) {
    return NextResponse.json(
      { ok: false, message: confirmed.message, code: confirmed.code },
      { status: confirmed.status >= 400 ? confirmed.status : 502 },
    );
  }

  const stamp = `토스승인:${paymentKey.slice(0, 24)}…`;
  const nextMemo = [order.delivery_memo, stamp].filter(Boolean).join(" / ");

  const { error: updateError } = await getSupabase()
    .from("orders")
    .update({
      status: "결제완료",
      delivery_memo: nextMemo,
    })
    .eq("order_number", orderId);

  if (updateError) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "결제는 승인됐지만 주문 상태 갱신에 실패했습니다. 고객센터로 문의해 주세요.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    orderNumber: orderId,
    paymentKey,
    method: confirmed.data.method,
    approvedAt: confirmed.data.approvedAt,
    order: orderInfo,
  });
}
