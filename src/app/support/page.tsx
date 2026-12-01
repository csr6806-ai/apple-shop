import type { Metadata } from "next";
import { BRAND } from "@/data/brand";
import FAQ from "@/components/home/FAQ";
import SupportQuickActions from "@/components/support/SupportQuickActions";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "고객센터",
  description: `${BRAND.name} 고객센터 · FAQ · 문의`,
};

export default function SupportPage() {
  return (
    <div className="bg-cream">
      <section className="border-b border-border bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <Breadcrumbs
            items={[
              { label: "홈", href: "/" },
              { label: "고객센터" },
            ]}
          />
          <p className="mt-4 text-sm font-semibold tracking-wide text-forest-green">
            고객센터
          </p>
          <h1 className="mt-2 text-3xl font-bold text-foreground sm:text-4xl">
            무엇을 도와드릴까요?
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted sm:text-base">
            배송·파손·선물 카드·회원 문의는 아래 채널로 연락해 주세요. 하단 FAQ에서
            카테고리·키워드로 먼저 찾아보시고, 없으면 전화·카카오톡으로 문의하세요.
          </p>

          <SupportQuickActions />
        </div>
      </section>

      <FAQ />
    </div>
  );
}
