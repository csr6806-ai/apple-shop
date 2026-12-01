import Link from "next/link";
import { Phone } from "lucide-react";
import { BRAND, SITE_NAV } from "@/data/brand";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-[#2a2a28] text-white safe-pb">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:gap-10 sm:px-6 sm:py-12 md:grid-cols-4">
        <div className="md:col-span-1">
          <p className="text-lg font-bold tracking-tight">{BRAND.name}</p>
          <p className="mt-3 text-sm leading-relaxed text-white/70">
            {BRAND.region}
            <br />
            {BRAND.tagline}
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-white/90">바로가기</p>
          <ul className="mt-3 space-y-1.5 text-sm text-white/65">
            {SITE_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="underline-offset-2 hover:text-white hover:underline"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-white/90">사업자 정보</p>
          <ul className="mt-3 space-y-1.5 text-sm text-white/65">
            <li>상호: {BRAND.name}</li>
            <li>대표: {BRAND.ceo}</li>
            <li>사업자등록번호: {BRAND.businessNo}</li>
            <li>통신판매업신고: {BRAND.mailOrderNo}</li>
            <li>주소: {BRAND.address}</li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-white/90">고객센터</p>
          <a
            href={BRAND.phoneTel}
            className="mt-3 inline-flex items-center gap-2 text-xl font-bold text-white transition-opacity hover:opacity-80"
          >
            <Phone className="h-5 w-5 text-deep-red" />
            {BRAND.phone}
          </a>
          <p className="mt-2 text-sm text-white/65">
            {BRAND.hours}
            <br />
            {BRAND.holiday}
          </p>
          <p className="mt-2 text-sm text-white/65">
            카카오톡 채널: {BRAND.kakaoChannel}
          </p>
          <a
            href={BRAND.emailMailto}
            className="mt-2 block text-sm text-white/65 underline-offset-2 hover:text-white hover:underline"
          >
            이메일: {BRAND.email}
          </a>
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            <Link
              href="/support/faq"
              className="text-white/70 underline-offset-2 hover:underline"
            >
              FAQ
            </Link>
            <Link
              href="/support/inquiry"
              className="text-white/70 underline-offset-2 hover:underline"
            >
              이메일 문의
            </Link>
            <Link
              href="/order-track"
              className="text-white/70 underline-offset-2 hover:underline"
            >
              주문조회
            </Link>
            <Link
              href="/compare"
              className="text-white/70 underline-offset-2 hover:underline"
            >
              상품 비교
            </Link>
            <Link
              href="/wishlist"
              className="text-white/70 underline-offset-2 hover:underline"
            >
              찜 목록
            </Link>
            <Link
              href="/support"
              className="text-white/70 underline-offset-2 hover:underline"
            >
              고객센터
            </Link>
            <Link
              href="/mypage"
              className="text-white/70 underline-offset-2 hover:underline"
            >
              마이페이지
            </Link>
            <Link
              href="/login"
              className="text-white/70 underline-offset-2 hover:underline"
            >
              로그인
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-white/45 sm:px-6">
          © 2026 {BRAND.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
