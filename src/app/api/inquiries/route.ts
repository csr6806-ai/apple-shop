import { NextResponse } from "next/server";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

const TOPICS = [
  "배송",
  "결제·주문",
  "교환·환불",
  "상품·품질",
  "선물",
  "회원",
  "기타",
] as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface Body {
  name?: string;
  email?: string;
  phone?: string;
  topic?: string;
  orderNumber?: string;
  subject?: string;
  message?: string;
}

export async function POST(request: Request) {
  const body = (await request.json()) as Body;
  const name = body.name?.trim() || "";
  const email = body.email?.trim().toLowerCase() || "";
  const phone = body.phone?.trim() || null;
  const topic = body.topic?.trim() || "기타";
  const orderNumber = body.orderNumber?.trim() || null;
  const subject = body.subject?.trim() || "";
  const message = body.message?.trim() || "";

  if (name.length < 2) {
    return NextResponse.json(
      { ok: false, message: "이름을 2자 이상 입력해 주세요." },
      { status: 400 },
    );
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { ok: false, message: "올바른 이메일을 입력해 주세요." },
      { status: 400 },
    );
  }
  if (!(TOPICS as readonly string[]).includes(topic)) {
    return NextResponse.json(
      { ok: false, message: "문의 유형을 선택해 주세요." },
      { status: 400 },
    );
  }
  if (subject.length < 2 || subject.length > 80) {
    return NextResponse.json(
      { ok: false, message: "제목은 2~80자로 입력해 주세요." },
      { status: 400 },
    );
  }
  if (message.length < 10 || message.length > 2000) {
    return NextResponse.json(
      { ok: false, message: "문의 내용은 10~2000자로 입력해 주세요." },
      { status: 400 },
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "문의 저장을 위해 Supabase 설정이 필요합니다. 이메일로 직접 보내 주세요.",
      },
      { status: 503 },
    );
  }

  const { data, error } = await getSupabase()
    .from("inquiries")
    .insert([
      {
        name,
        email,
        phone,
        topic,
        order_number: orderNumber,
        subject,
        message,
        status: "접수",
      },
    ])
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      {
        ok: false,
        message:
          error.message.includes("inquiries") || error.code === "42P01"
            ? "문의 테이블이 없습니다. Supabase에서 supabase/inquiries.sql을 실행해 주세요."
            : error.message || "문의 접수에 실패했습니다.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    id: data?.id,
    message: "문의가 접수되었습니다. 영업일 기준 1~2일 내 답변드립니다.",
  });
}
