import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/data/brand";
import ContactInquiryForm from "@/components/support/ContactInquiryForm";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "이메일 문의",
  description: `${BRAND.name} 이메일 문의 · 배송·결제·교환 상담`,
};

export default function InquiryPage() {
  return (
    <div className="bg-cream px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-2xl">
        <Breadcrumbs
          items={[
            { label: "홈", href: "/" },
            { label: "고객센터", href: "/support" },
            { label: "이메일 문의" },
          ]}
        />
        <p className="mt-4 text-sm font-semibold tracking-wide text-deep-red">
          이메일 문의
        </p>
        <h1 className="mt-2 text-3xl font-bold text-foreground">문의하기</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          아래 양식을 남겨 주시면 영업일 기준 1~2일 내 이메일로 답변드립니다.
          급한 건은{" "}
          <a href={BRAND.phoneTel} className="font-semibold text-deep-red underline">
            {BRAND.phone}
          </a>
          또는{" "}
          <Link href="/support/faq" className="font-semibold underline">
            FAQ
          </Link>
          를 먼저 확인해 주세요.
        </p>
        <div className="mt-8">
          <ContactInquiryForm />
        </div>
      </div>
    </div>
  );
}
