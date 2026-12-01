import Link from "next/link";
import { Phone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-[#2a2a28] text-white safe-pb">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:gap-10 sm:px-6 sm:py-12 md:grid-cols-3">
        <div>
          <p className="text-lg font-bold tracking-tight">아침이슬 과수원</p>
          <p className="mt-3 text-sm leading-relaxed text-white/70">
            경북 청송군 해발 400m
            <br />
            30년 전통 산지 직송 사과농장
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-white/90">사업자 정보</p>
          <ul className="mt-3 space-y-1.5 text-sm text-white/65">
            <li>상호: 아침이슬 과수원</li>
            <li>대표: 김청송</li>
            <li>사업자등록번호: 123-45-67890</li>
            <li>통신판매업신고: 2024-경북청송-0123</li>
            <li>주소: 경북 청송군 주왕산면 과수원길 27</li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-white/90">고객센터</p>
          <a
            href="tel:1588-0000"
            className="mt-3 inline-flex items-center gap-2 text-xl font-bold text-white transition-opacity hover:opacity-80"
          >
            <Phone className="h-5 w-5 text-deep-red" />
            1588-0000
          </a>
          <p className="mt-2 text-sm text-white/65">
            평일 09:00 ~ 18:00 (점심 12:00~13:00)
            <br />
            주말·공휴일 휴무
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            <Link href="/#faq" className="text-white/70 underline-offset-2 hover:underline">
              자주 묻는 질문
            </Link>
            <Link href="/#products" className="text-white/70 underline-offset-2 hover:underline">
              사과 구매하기
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-white/45 sm:px-6">
          © 2026 아침이슬 과수원. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
