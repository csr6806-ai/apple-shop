import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { BRAND } from "@/data/brand";
import { seasonGuide } from "@/data/content";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageShareButton from "@/components/ui/PageShareButton";

export const metadata: Metadata = {
  title: "산지이야기",
  description: `${BRAND.name} 청송 산지와 사계절 이야기`,
};

export default function StoryPage() {
  return (
    <div className="bg-cream">
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Breadcrumbs
            items={[{ label: "홈", href: "/" }, { label: "산지이야기" }]}
          />
          <PageShareButton
            title={`${BRAND.name} 산지이야기`}
            text="청송 산지와 사계절 이야기를 확인해 보세요."
          />
        </div>
        <p className="mt-4 text-sm font-semibold tracking-wide text-forest-green">
          산지이야기
        </p>
        <h1 className="mt-2 text-3xl font-bold text-foreground sm:text-4xl">
          청송이 키우고,
          <br />
          부부가 고릅니다
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-muted sm:text-base">
          주왕산 자락의 일교차, 낮과 밤의 온도 차가 사과의 당을 모읍니다.
          {BRAND.name}는 그 자연을 거스르지 않고, 손이 더 가더라도 제대로 익은
          알만 박스에 담습니다.
        </p>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          <div className="relative aspect-[5/4] overflow-hidden">
            <Image
              src="https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1200&q=80"
              alt="푸른 과수원 풍경"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          <div className="flex flex-col justify-center">
            <h2 className="text-xl font-bold text-foreground sm:text-2xl">
              초생재배, 풀과 함께
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
              제초제로 땅을 비우지 않습니다. 풀뿌리가 흙을 붙잡고, 미생물이
              순환하며, 나무는 천천히 힘을 쌓습니다. 당장은 김매기가 힘들지만,
              그렇게 자란 과육이 더 단단하고 달다는 것을 {BRAND.years}년의
              혀가 압니다.
            </p>
            <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
              출고 전에는 비파괴 당도 선별을 거칩니다. 기준에 못 미치는 알은
              가정용·가공용으로 나누어, 생과 정품의 신뢰를 지킵니다.
            </p>
          </div>
        </div>

        <h2 className="mt-16 text-2xl font-bold text-foreground">사계절 이야기</h2>
        <div className="mt-8 space-y-10">
          {seasonGuide.map((item, index) => (
            <article
              key={item.season}
              className={`grid items-center gap-6 lg:grid-cols-2 lg:gap-10 ${
                index % 2 === 1 ? "lg:[&>div:first-child]:order-2" : ""
              }`}
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
              <div>
                <p className="text-xs font-semibold tracking-wide text-deep-red">
                  {item.season} · {item.months}
                </p>
                <h3 className="mt-2 text-xl font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-muted">{item.body}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-14 flex flex-wrap gap-3">
          <Link
            href="/#products"
            className="inline-flex h-11 items-center rounded-lg bg-deep-red px-5 text-sm font-semibold text-white hover:bg-deep-red-dark"
          >
            사과 구매하기
          </Link>
          <Link
            href="/farm"
            className="inline-flex h-11 items-center rounded-lg border border-border bg-white px-5 text-sm font-semibold hover:bg-warm-beige"
          >
            농장 소개
          </Link>
          <Link
            href="/journal"
            className="inline-flex h-11 items-center rounded-lg border border-border bg-white px-5 text-sm font-semibold hover:bg-warm-beige"
          >
            재배일지
          </Link>
        </div>
      </section>
    </div>
  );
}
