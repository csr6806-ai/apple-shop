import Link from "next/link";
import type { Metadata } from "next";
import { Phone } from "lucide-react";
import { BRAND } from "@/data/brand";
import FAQ from "@/components/home/FAQ";

export const metadata: Metadata = {
  title: "고객센터",
  description: `${BRAND.name} 고객센터 · FAQ · 문의`,
};

export default function SupportPage() {
  return (
    <div className="bg-cream">
      <section className="border-b border-border bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <p className="text-sm font-semibold tracking-wide text-forest-green">
            고객센터
          </p>
          <h1 className="mt-2 text-3xl font-bold text-foreground sm:text-4xl">
            무엇을 도와드릴까요?
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted sm:text-base">
            배송·파손·선물 카드·회원 문의는 아래 채널로 연락해 주세요. 하단 FAQ에서
            카테고리·키워드로 먼저 찾아보시고, 없으면 전화·카카오톡으로 문의하세요.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <a
              href={BRAND.phoneTel}
              className="border border-border bg-cream p-5 transition-colors hover:bg-warm-beige"
            >
              <Phone className="h-5 w-5 text-deep-red" />
              <p className="mt-3 text-sm font-semibold text-foreground">전화 상담</p>
              <p className="mt-1 text-xl font-bold text-foreground">{BRAND.phone}</p>
              <p className="mt-2 text-xs text-muted">
                {BRAND.hours}
                <br />
                {BRAND.holiday}
              </p>
            </a>
            <div className="border border-border bg-cream p-5">
              <p className="text-sm font-semibold text-foreground">카카오톡 채널</p>
              <p className="mt-3 text-xl font-bold text-foreground">
                {BRAND.kakaoChannel}
              </p>
              <p className="mt-2 text-xs text-muted">
                파손 사진·주문번호와 함께 보내 주세요.
              </p>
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
              </div>
            </div>
          </div>
        </div>
      </section>

      <FAQ />
    </div>
  );
}
