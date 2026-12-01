import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { BRAND } from "@/data/brand";
import { journalEntries } from "@/data/content";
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

        <div className="mt-10 grid gap-8 sm:grid-cols-2">
          {journalEntries.map((entry) => (
            <article
              key={entry.id}
              className="overflow-hidden border border-border bg-white"
            >
              <div className="relative aspect-[16/10]">
                <Image
                  src={entry.image}
                  alt={entry.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 50vw"
                />
              </div>
              <div className="p-5 sm:p-6">
                <p className="text-xs font-semibold text-muted">{entry.date}</p>
                <h2 className="mt-2 text-lg font-bold text-foreground">
                  {entry.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {entry.summary}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {entry.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-warm-beige px-2.5 py-1 text-xs font-medium text-forest-green"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/#products"
            className="inline-flex h-11 items-center rounded-lg bg-forest-green px-5 text-sm font-semibold text-white hover:bg-forest-green-light"
          >
            지금 수확분 주문하기
          </Link>
        </div>
      </section>
    </div>
  );
}
