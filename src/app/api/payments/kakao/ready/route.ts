import { NextResponse } from "next/server";
import {
  encodeKakaoPaySession,
  getKakaoPayCid,
  getPublicSiteUrl,
  isKakaoPayConfigured,
  kakaoPayRequest,
  KAKAO_PAY_COOKIE,
  KAKAO_PAY_READY_URL,
  type KakaoReadyResponse,
} from "@/lib/kakao-pay";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { OrderItemJson, PaymentMethodDb } from "@/types/database";

interface ReadyBody {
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
  quantity?: number;
  isGift?: boolean;
  giftMessage?: string;
  couponCode?: string;
  discountAmount?: number;
}

export async function POST(request: Request) {
  if (!isKakaoPayConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "카카오페이 연동 키가 없습니다. 카카오페이 개발자센터에서 Secret key(dev/운영)를 발급받아 KAKAO_PAY_SECRET_KEY에 넣어 주세요. 테스트 CID는 TC0ONETIME 입니다.",
      },
      { status: 503 },
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        message: "주문 저장을 위해 Supabase 환경변수가 필요합니다.",
      },
      { status: 503 },
    );
  }

  const body = (await request.json()) as ReadyBody;
  const orderNumber = body.orderNumber?.trim() || "";
  const items = body.items ?? [];
  const totalAmount = Number(body.totalAmount) || 0;
  const ordererName = body.ordererName?.trim() || "";
  const ordererPhone = body.ordererPhone?.trim() || "";
  const recipientName = body.recipientName?.trim() || "";
  const recipientPhone = body.recipientPhone?.trim() || "";
  const zipCode = body.zipCode?.trim() || "";
  const address = body.address?.trim() || "";
  const quantity = Math.max(1, Number(body.quantity) || 1);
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

  const partnerUserId = body.userId || `guest-${ordererPhone.replace(/\D/g, "")}`;
  const site = getPublicSiteUrl(request.url);
  const cid = getKakaoPayCid();

  const { error: insertError } = await getSupabase().from("orders").insert([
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
      delivery_memo: body.deliveryMemo || null,
      items,
      total_amount: totalAmount,
      payment_method: "kakaopay" as PaymentMethodDb,
      status: "입금대기",
      tracking_number: null,
    },
  ]);

  if (insertError) {
    return NextResponse.json(
      {
        ok: false,
        message:
          insertError.message ||
          "주문 저장에 실패했습니다. 잠시 후 다시 시도해 주세요.",
      },
      { status: 500 },
    );
  }

  const ready = await kakaoPayRequest<KakaoReadyResponse>(KAKAO_PAY_READY_URL, {
    cid,
    partner_order_id: orderNumber,
    partner_user_id: partnerUserId,
    item_name: itemName.slice(0, 100),
    quantity,
    total_amount: totalAmount,
    tax_free_amount: totalAmount, // 농산물 면세
    approval_url: `${site}/payments/kakao/success`,
    cancel_url: `${site}/payments/kakao/cancel?order=${encodeURIComponent(orderNumber)}`,
    fail_url: `${site}/payments/kakao/fail?order=${encodeURIComponent(orderNumber)}`,
  });

  if (!ready.ok) {
    await getSupabase()
      .from("orders")
      .update({
        delivery_memo: [
          body.deliveryMemo,
          `카카오페이준비실패:${ready.message}`,
        ]
          .filter(Boolean)
          .join(" / "),
      })
      .eq("order_number", orderNumber);
    return NextResponse.json(
      { ok: false, message: ready.message },
      { status: ready.status >= 400 ? ready.status : 502 },
    );
  }

  const redirectUrl =
    ready.data.next_redirect_pc_url || ready.data.next_redirect_mobile_url;

  if (!ready.data.tid || !redirectUrl) {
    return NextResponse.json(
      { ok: false, message: "카카오페이 결제 URL을 받지 못했습니다." },
      { status: 502 },
    );
  }

  const response = NextResponse.json({
    ok: true,
    tid: ready.data.tid,
    redirectUrl,
    orderNumber,
  });

  response.cookies.set(
    KAKAO_PAY_COOKIE,
    encodeKakaoPaySession({
      tid: ready.data.tid,
      orderNumber,
      partnerUserId,
      totalAmount,
      itemName,
      itemCount: quantity,
      isGift: body.isGift,
      giftMessage: body.giftMessage,
      recipientName,
      couponCode: body.couponCode,
      discountAmount: body.discountAmount,
    }),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: site.startsWith("https"),
      path: "/",
      maxAge: 60 * 30,
    },
  );

  return response;
}
