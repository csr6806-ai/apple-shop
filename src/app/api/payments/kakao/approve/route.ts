import { NextResponse } from "next/server";
import {
  getKakaoPayCid,
  getPublicSiteUrl,
  isKakaoPayConfigured,
  kakaoPayRequest,
  KAKAO_PAY_APPROVE_URL,
  KAKAO_PAY_COOKIE,
  readKakaoPaySession,
  type KakaoApproveResponse,
} from "@/lib/kakao-pay";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { OrderCompleteInfo } from "@/types";

export async function POST(request: Request) {
  if (!isKakaoPayConfigured()) {
    return NextResponse.json(
      { ok: false, message: "카카오페이 Secret Key가 설정되지 않았습니다." },
      { status: 503 },
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, message: "Supabase 환경변수가 필요합니다." },
      { status: 503 },
    );
  }

  const body = (await request.json()) as { pg_token?: string };
  const pgToken = body.pg_token?.trim() || "";
  if (!pgToken) {
    return NextResponse.json(
      { ok: false, message: "pg_token이 없습니다. 결제를 다시 시도해 주세요." },
      { status: 400 },
    );
  }

  const session = await readKakaoPaySession();
  if (!session?.tid || !session.orderNumber) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "결제 세션이 만료되었습니다. 주문서에서 카카오페이로 다시 결제를 시작해 주세요.",
      },
      { status: 400 },
    );
  }

  const approve = await kakaoPayRequest<KakaoApproveResponse>(
    KAKAO_PAY_APPROVE_URL,
    {
      cid: getKakaoPayCid(),
      tid: session.tid,
      partner_order_id: session.orderNumber,
      partner_user_id: session.partnerUserId,
      pg_token: pgToken,
    },
  );

  if (!approve.ok) {
    return NextResponse.json(
      { ok: false, message: approve.message },
      { status: approve.status >= 400 ? approve.status : 502 },
    );
  }

  const paidTotal = approve.data.amount?.total ?? session.totalAmount;
  const supabase = getSupabase();
  const { data: existing } = await supabase
    .from("orders")
    .select("delivery_memo")
    .eq("order_number", session.orderNumber)
    .maybeSingle();

  const prevMemo = (existing?.delivery_memo as string | null) || "";
  const tidTag = `카카오페이승인:${approve.data.tid}`;
  const nextMemo = prevMemo.includes("카카오페이승인:")
    ? prevMemo
    : [prevMemo, tidTag].filter(Boolean).join(" / ");

  const { error } = await supabase
    .from("orders")
    .update({
      status: "결제완료",
      delivery_memo: nextMemo || null,
    })
    .eq("order_number", session.orderNumber);

  if (error) {
    console.error("Kakao approve DB update failed", error);
  }

  const orderInfo: OrderCompleteInfo = {
    orderNumber: session.orderNumber,
    paymentMethod: "kakaopay",
    totalAmount: paidTotal,
    itemCount: session.itemCount,
    isGift: session.isGift,
    giftMessage: session.giftMessage,
    recipientName: session.recipientName,
    couponCode: session.couponCode,
    discountAmount: session.discountAmount,
  };

  const response = NextResponse.json({
    ok: true,
    order: orderInfo,
    approvedAt: approve.data.approved_at,
  });

  const site = getPublicSiteUrl(request.url);
  response.cookies.set(KAKAO_PAY_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: site.startsWith("https"),
    path: "/",
    maxAge: 0,
  });

  return response;
}
