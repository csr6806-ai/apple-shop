import { NextResponse } from "next/server";
import { getPublicSiteUrl } from "@/lib/kakao-pay";
import {
  getTossClientKey,
  isTossConfigured,
  isTossPaymentMethod,
} from "@/lib/toss-pay";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { OrderItemJson, PaymentMethodDb } from "@/types/database";

interface PrepareBody {
  orderNumber?: string;
  userId?: string | null;
  ordererName?: string;
  ordererPhone?: string;
  recipientName?: string;
  recipientPhone?: string;
  zipCode?: string;
  address?: string;
  addressDetail?: string | null;
  deliveryMemo?: string | null;
  items?: OrderItemJson[];
  totalAmount?: number;
  itemName?: string;
  paymentMethod?: string;
  customerEmail?: string;
  isGift?: boolean;
  giftMessage?: string;
  couponCode?: string;
  discountAmount?: number;
  cardInstallment?: string;
}

export async function POST(request: Request) {
  if (!isTossConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        code: "TOSS_NOT_CONFIGURED",
        fallback: "simulation",
        message:
          "토스페이먼츠 키가 없어 시뮬레이션으로 전환합니다. .env.local에 NEXT_PUBLIC_TOSS_CLIENT_KEY / TOSS_SECRET_KEY를 넣으면 실결제창이 열립니다.",
      },
      { status: 503 },
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, message: "Supabase 환경변수가 필요합니다." },
      { status: 503 },
    );
  }

  const body = (await request.json()) as PrepareBody;
  const method = body.paymentMethod || "";
  if (!isTossPaymentMethod(method as never)) {
    return NextResponse.json(
      { ok: false, message: "토스로 처리할 수 없는 결제 수단입니다." },
      { status: 400 },
    );
  }

  const orderNumber = body.orderNumber?.trim() || "";
  const items = body.items ?? [];
  const totalAmount = Number(body.totalAmount) || 0;
  const ordererName = body.ordererName?.trim() || "";
  const ordererPhone = body.ordererPhone?.trim() || "";
  const recipientName = body.recipientName?.trim() || "";
  const recipientPhone = body.recipientPhone?.trim() || "";
  const zipCode = body.zipCode?.trim() || "";
  const address = body.address?.trim() || "";
  const itemName =
    body.itemName?.trim() ||
    (items[0]?.name
      ? items.length > 1
        ? `${items[0].name} 외 ${items.length - 1}건`
        : items[0].name
      : "부부워커 사과");

  if (
    !orderNumber ||
    !ordererName ||
    !ordererPhone ||
    !recipientName ||
    !recipientPhone ||
    !zipCode ||
    !address ||
    items.length === 0 ||
    totalAmount < 1
  ) {
    return NextResponse.json(
      { ok: false, message: "결제에 필요한 주문 정보가 부족합니다." },
      { status: 400 },
    );
  }

  const giftBits = [
    body.isGift ? `선물주문 / 카드문구:${(body.giftMessage || "").slice(0, 80)}` : null,
    body.couponCode
      ? `쿠폰:${body.couponCode}${
          body.discountAmount
            ? `(-${body.discountAmount.toLocaleString("ko-KR")}원)`
            : ""
        }`
      : null,
  ].filter(Boolean);

  const deliveryMemo = [...giftBits, body.deliveryMemo]
    .filter(Boolean)
    .join(" / ");

  const { error } = await getSupabase().from("orders").insert([
    {
      order_number: orderNumber,
      user_id: body.userId || null,
      orderer_name: ordererName,
      orderer_phone: ordererPhone,
      recipient_name: recipientName,
      recipient_phone: recipientPhone,
      zip_code: zipCode,
      address,
      address_detail: body.addressDetail || null,
      delivery_memo: deliveryMemo || null,
      items,
      total_amount: totalAmount,
      payment_method: method as PaymentMethodDb,
      status: "입금대기",
      tracking_number: null,
    },
  ]);

  if (error) {
    return NextResponse.json(
      {
        ok: false,
        message: error.message || "주문 저장에 실패했습니다.",
      },
      { status: 500 },
    );
  }

  const site = getPublicSiteUrl(request.url);
  const customerKey = (
    body.userId ||
    `guest-${ordererPhone.replace(/\D/g, "").slice(-11) || orderNumber}`
  ).slice(0, 50);

  return NextResponse.json({
    ok: true,
    clientKey: getTossClientKey(),
    customerKey,
    orderId: orderNumber,
    orderName: itemName.slice(0, 100),
    amount: totalAmount,
    paymentMethod: method,
    cardInstallment: body.cardInstallment || "0",
    customerName: ordererName,
    customerEmail: body.customerEmail || undefined,
    customerMobilePhone: ordererPhone,
    successUrl: `${site}/payments/toss/success`,
    failUrl: `${site}/payments/toss/fail?order=${encodeURIComponent(orderNumber)}`,
    meta: {
      isGift: body.isGift,
      giftMessage: body.giftMessage,
      recipientName,
      couponCode: body.couponCode,
      discountAmount: body.discountAmount,
      itemCount: items.reduce((s, i) => s + i.quantity, 0),
    },
  });
}
