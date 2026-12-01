"use client";

import Link from "next/link";
import { Check, Copy, MessageCircle, Phone } from "lucide-react";
import { useState } from "react";
import { BRAND } from "@/data/brand";
import { FAQ_CATEGORIES } from "@/data/faq";
import { useToastStore } from "@/store/toastStore";

export default function SupportQuickActions() {
  const showToast = useToastStore((s) => s.show);
  const [copied, setCopied] = useState(false);

  const copyPhone = async () => {
    try {
      await navigator.clipboard.writeText(BRAND.phone.replace(/-/g, ""));
      setCopied(true);
      showToast("전화번호를 복사했습니다");
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      showToast("복사에 실패했습니다");
    }
  };

  return (
    <>
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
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
            onClick={copyPhone}
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-semibold hover:bg-warm-beige"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-forest-green" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? "복사됨" : "번호 복사"}
          </button>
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
          <p className="text-sm font-semibold text-foreground">회원 서비스</p>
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
          </div>
        </div>
      </div>

      <div className="mt-8">
        <p className="text-xs font-semibold tracking-wide text-muted">
          FAQ 바로가기
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {FAQ_CATEGORIES.filter((c) => c.id !== "all").map((item) => (
            <Link
              key={item.id}
              href={`/support?cat=${item.id}#faq`}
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
