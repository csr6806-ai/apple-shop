import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { BRAND } from "@/data/brand";
import { cultivationSteps, farmGallery } from "@/data/content";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import PageShareButton from "@/components/ui/PageShareButton";

export const metadata: Metadata = {
  title: "농장소개",
  description: `${BRAND.name} 청송 고랭지 부부 농장 소개`,
};

export default function FarmPage() {
  return (
    <div className="bg-cream">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pt-6 sm:px-6">
        <Breadcrumbs
          items={[{ label: "홈", href: "/" }, { label: "농장소개" }]}
        />
        <PageShareButton
          title={`${BRAND.name} 농장소개`}
          text="청송 고랭지 부부 농장 이야기를 확인해 보세요."
        />
      </div>
      <section className="relative mt-4 h-[42vh] min-h-[280px] overflow-hidden sm:h-[52vh]">
        <Image
          src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1600&q=80"
          alt="청송 산지와 부부워커 사과 농장 풍경"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/45" />
        <div className="relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-end px-4 pb-10 sm:px-6">
          <p className="text-sm font-semibold tracking-wide text-white/80">
            농장소개
          </p>
          <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
            {BRAND.name} 농장
          </h1>
          <p className="mt-2 max-w-xl text-sm text-white/85 sm:text-base">
            {BRAND.region} · 부부 경영 · 초생재배 · 당일 수확
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <h2 className="text-2xl font-bold text-foreground">
              왜 부부워커인가
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
              큰 농장보다, 부부가 손길이 닿는 나무 수를 지키기로 했습니다.
              아침에는 함께 적과하고, 오후에는 당도를 재며, 저녁에는 내일 보낼
              박스를 준비합니다. {BRAND.years}년 동안 쌓인 감각이 곧 선별
              기준입니다.
            </p>
            <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
              주소는 {BRAND.address}입니다. 주왕산 자락의 일교차와 맑은 물이
              과육의 아삭함을 만들고, 우리는 그 환경을 해치지 않는 방식으로
              나무를 돌봅니다.
            </p>
            <dl className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="border border-border bg-white p-4">
                <dt className="text-xs font-semibold text-muted">대표</dt>
                <dd className="mt-1 text-sm font-bold text-foreground">
                  {BRAND.ceo}
                </dd>
              </div>
              <div className="border border-border bg-white p-4">
                <dt className="text-xs font-semibold text-muted">재배 연수</dt>
                <dd className="mt-1 text-sm font-bold text-foreground">
                  {BRAND.years}년+
                </dd>
              </div>
              <div className="border border-border bg-white p-4">
                <dt className="text-xs font-semibold text-muted">고도</dt>
                <dd className="mt-1 text-sm font-bold text-foreground">
                  해발 약 400m
                </dd>
              </div>
              <div className="border border-border bg-white p-4">
                <dt className="text-xs font-semibold text-muted">고객센터</dt>
                <dd className="mt-1 text-sm font-bold text-foreground">
                  {BRAND.phone}
                </dd>
              </div>
            </dl>
          </div>
          <div className="relative aspect-[4/5] overflow-hidden">
            <Image
              src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1000&q=80"
              alt="과수원에서 사과나무를 돌보는 모습"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </div>

        <h2 className="mt-16 text-2xl font-bold text-foreground">재배 원칙</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cultivationSteps.map((step) => (
            <div key={step.step} className="border border-border bg-white p-5">
              <p className="text-xs font-bold text-deep-red">{step.step}</p>
              <h3 className="mt-2 font-bold text-foreground">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-16 text-2xl font-bold text-foreground">농장 갤러리</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {farmGallery.map((item) => (
            <figure key={item.src} className="relative aspect-square overflow-hidden">
              <Image
                src={item.src}
                alt={item.alt}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 100vw, 25vw"
              />
            </figure>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          <Link
            href="/#products"
            className="inline-flex h-11 items-center rounded-lg bg-deep-red px-5 text-sm font-semibold text-white hover:bg-deep-red-dark"
          >
            사과 구매하기
          </Link>
          <Link
            href="/story"
            className="inline-flex h-11 items-center rounded-lg border border-border bg-white px-5 text-sm font-semibold hover:bg-warm-beige"
          >
            산지이야기
          </Link>
          <Link
            href="/journal"
            className="inline-flex h-11 items-center rounded-lg border border-border bg-white px-5 text-sm font-semibold hover:bg-warm-beige"
          >
            재배일지 보기
          </Link>
        </div>
      </section>
    </div>
  );
}
