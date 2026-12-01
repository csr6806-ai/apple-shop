import Link from "next/link";
import type { Metadata } from "next";
import { BRAND } from "@/data/brand";
import JournalCatalog from "@/components/journal/JournalCatalog";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageShareButton from "@/components/ui/PageShareButton";

export const metadata: Metadata = {
  title: "재배일지",
  description: `${BRAND.name} 농장 재배일지`,
};

export default function JournalPage() {
  return (
    <div className="bg-cream">
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Breadcrumbs
            items={[{ label: "홈", href: "/" }, { label: "재배일지" }]}
          />
          <PageShareButton
            title={`${BRAND.name} 재배일지`}
            text="밭에서 쓰는 일기를 확인해 보세요."
          />
        </div>
        <p className="mt-4 text-sm font-semibold tracking-wide text-deep-red">
          재배일지
        </p>
        <h1 className="mt-2 text-3xl font-bold text-foreground sm:text-4xl">
          밭에서 쓰는 일기
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-muted sm:text-base">
          수확·적과·개화처럼 눈에 보이는 순간을 기록합니다. 사장님과 고객이 같은
          계절을 느끼게 하고 싶어서입니다.
        </p>

        <JournalCatalog />

        <div className="mt-12 flex flex-wrap justify-center gap-3">
          <Link
            href="/#products"
            className="inline-flex h-11 items-center rounded-lg bg-forest-green px-5 text-sm font-semibold text-white hover:bg-forest-green-light"
          >
            지금 수확분 주문하기
          </Link>
          <Link
            href="/farm"
            className="inline-flex h-11 items-center rounded-lg border border-border bg-white px-5 text-sm font-semibold hover:bg-warm-beige"
          >
            농장소개
          </Link>
          <Link
            href="/story"
            className="inline-flex h-11 items-center rounded-lg border border-border bg-white px-5 text-sm font-semibold hover:bg-warm-beige"
          >
            산지이야기
          </Link>
        </div>
      </section>
    </div>
  );
}
