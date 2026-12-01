import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/data/brand";
import FAQ from "@/components/home/FAQ";
import SupportQuickActions from "@/components/support/SupportQuickActions";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "고객센터",
  description: `${BRAND.name} 고객센터 · FAQ · 이메일 문의`,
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
            배송·파손·선물 카드·회원 문의는 전화·이메일·카카오톡으로 연락해 주세요.
            FAQ는 자주 찾는 질문 5개를 먼저 보여 드리며,{" "}
            <Link href="/support/faq" className="font-semibold text-deep-red underline">
              전체 FAQ
            </Link>
            와{" "}
            <Link
              href="/support/inquiry"
              className="font-semibold text-deep-red underline"
            >
              이메일 문의
            </Link>
            도 이용할 수 있습니다.
          </p>

          <SupportQuickActions />

          <div className="mt-6 flex flex-wrap gap-2">
            {(
              [
                ["shipping", "배송"],
                ["order", "결제·주문"],
                ["return", "교환·환불"],
                ["gift", "선물"],
              ] as const
            ).map(([id, label]) => (
              <Link
                key={id}
                href={`/support/faq?cat=${id}`}
                className="inline-flex h-9 items-center rounded-full border border-border bg-cream px-3.5 text-xs font-semibold text-foreground hover:bg-warm-beige"
              >
                {label} FAQ
              </Link>
            ))}
          </div>
        </div>
      </section>

      <FAQ variant="preview" previewLimit={5} />
    </div>
  );
}
