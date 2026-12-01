"use client";

import Link from "next/link";
import { Check, Copy, Mail, MessageCircle, Phone } from "lucide-react";
import { useState } from "react";
import { BRAND } from "@/data/brand";
import { FAQ_CATEGORIES } from "@/data/faq";
import { useToastStore } from "@/store/toastStore";

export default function SupportQuickActions() {
  const showToast = useToastStore((s) => s.show);
  const [copied, setCopied] = useState<"phone" | "email" | null>(null);

  const copy = async (kind: "phone" | "email", value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      showToast(kind === "phone" ? "전화번호를 복사했습니다" : "이메일을 복사했습니다");
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      showToast("복사에 실패했습니다");
    }
  };

  return (
    <>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border border-border bg-cream p-5">
          <Phone className="h-5 w-5 text-deep-red" />
          <p className="mt-3 text-sm font-semibold text-foreground">전화 상담</p>
          <a
            href={BRAND.phoneTel}
            className="mt-1 block text-xl font-bold text-foreground hover:text-deep-red"
          >
            {BRAND.phone}
          </a>
          <p className="mt-2 text-xs text-muted">
            {BRAND.hours}
            <br />
            {BRAND.holiday}
          </p>
          <button
            type="button"
            onClick={() => copy("phone", BRAND.phone.replace(/-/g, ""))}
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-semibold hover:bg-warm-beige"
          >
            {copied === "phone" ? (
              <Check className="h-3.5 w-3.5 text-forest-green" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied === "phone" ? "복사됨" : "번호 복사"}
          </button>
        </div>

        <div className="border border-border bg-cream p-5">
          <Mail className="h-5 w-5 text-deep-red" />
          <p className="mt-3 text-sm font-semibold text-foreground">이메일 문의</p>
          <a
            href={BRAND.emailMailto}
            className="mt-1 block break-all text-base font-bold text-foreground hover:text-deep-red"
          >
            {BRAND.email}
          </a>
          <p className="mt-2 text-xs text-muted">
            양식 접수 또는 직접 메일 · 영업일 1~2일 내 답변
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/support/inquiry"
              className="inline-flex h-9 items-center rounded-lg bg-deep-red px-3 text-xs font-semibold text-white"
            >
              문의 양식
            </Link>
            <button
              type="button"
              onClick={() => copy("email", BRAND.email)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-semibold hover:bg-warm-beige"
            >
              {copied === "email" ? (
                <Check className="h-3.5 w-3.5 text-forest-green" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              주소 복사
            </button>
          </div>
        </div>

        <div className="border border-border bg-cream p-5">
          <MessageCircle className="h-5 w-5 text-forest-green" />
          <p className="mt-3 text-sm font-semibold text-foreground">카카오톡 채널</p>
          <p className="mt-3 text-xl font-bold text-foreground">
            {BRAND.kakaoChannel}
          </p>
          <p className="mt-2 text-xs text-muted">
            파손 사진·주문번호와 함께 보내 주세요.
          </p>
          <a
            href={`https://www.google.com/search?q=${encodeURIComponent(`카카오톡 ${BRAND.kakaoChannel}`)}`}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex h-9 items-center rounded-lg bg-[#FEE500] px-3 text-xs font-semibold text-[#191919]"
          >
            채널 찾기
          </a>
        </div>

        <div className="border border-border bg-cream p-5">
          <p className="text-sm font-semibold text-foreground">회원 · 주문</p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            로그인 후 마이페이지에서 주문·배송·정보 수정이 가능합니다.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/login"
              className="inline-flex h-9 items-center rounded-lg bg-forest-green px-3 text-xs font-semibold text-white"
            >
              로그인
            </Link>
            <Link
              href="/mypage"
              className="inline-flex h-9 items-center rounded-lg border border-border bg-white px-3 text-xs font-semibold"
            >
              마이페이지
            </Link>
            <Link
              href="/order-track"
              className="inline-flex h-9 items-center rounded-lg border border-border bg-white px-3 text-xs font-semibold"
            >
              비회원 조회
            </Link>
            <Link
              href="/products"
              className="inline-flex h-9 items-center rounded-lg border border-border bg-white px-3 text-xs font-semibold"
            >
              사과 구매
            </Link>
            <Link
              href="/gifts"
              className="inline-flex h-9 items-center rounded-lg border border-border bg-white px-3 text-xs font-semibold"
            >
              선물추천
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold tracking-wide text-muted">
            FAQ 바로가기
          </p>
          <Link
            href="/support/faq"
            className="text-xs font-semibold text-deep-red underline-offset-2 hover:underline"
          >
            전체 FAQ 보기
          </Link>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {FAQ_CATEGORIES.filter((c) => c.id !== "all").map((item) => (
            <Link
              key={item.id}
              href={`/support/faq?cat=${item.id}`}
              className="rounded-full border border-border bg-white px-3 py-1.5 text-xs font-semibold text-foreground hover:border-forest-green hover:bg-forest-green/5"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
