"use client";

import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/data/brand";

export default function Hero() {
  return (
    <section className="relative flex min-h-[100svh] w-full items-end overflow-hidden sm:min-h-[92vh]">
      <Image
        src="https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=1920&q=80"
        alt="부부워커 사과 과수원의 잘 익은 붉은 사과"
        fill
        priority
        className="object-cover object-center animate-[slow-zoom_18s_ease-in-out_infinite_alternate]"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/25" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-20 pt-24 sm:px-6 sm:pb-24 sm:pt-28 safe-pb">
        <p className="animate-fade-up text-sm font-semibold tracking-[0.2em] text-white/85 sm:text-base">
          {BRAND.name}
        </p>
        <h1 className="animate-fade-up-delay mt-3 max-w-3xl text-[1.75rem] font-bold leading-tight tracking-tight break-keep text-white sm:text-5xl sm:leading-[1.15]">
          부부가 함께 키운
          <br />
          산지 직송 꿀사과
        </h1>
        <p className="animate-fade-up-delay-2 mt-4 max-w-xl text-sm leading-relaxed text-white/85 sm:mt-5 sm:text-lg">
          {BRAND.region} 일교차가 빚어낸 아삭한 식감과 15Brix 이상의 고당도를,
          당일 수확해 문 앞까지 보내드립니다.
        </p>
        <div className="animate-fade-up-delay-2 mt-7 flex w-full max-w-md flex-col gap-3 sm:mt-8 sm:max-w-none sm:flex-row">
          <Link
            href="/products"
            className="inline-flex h-12 items-center justify-center rounded-lg bg-deep-red px-7 text-sm font-semibold text-white shadow-lg shadow-black/20 transition-all duration-200 hover:scale-[1.03] hover:bg-deep-red-dark active:scale-[0.98] sm:text-base"
          >
            지금 사과 주문하기
          </Link>
          <Link
            href="/farm"
            className="inline-flex h-12 items-center justify-center rounded-lg border border-white/40 bg-white/10 px-7 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:scale-[1.03] hover:bg-white/20 active:scale-[0.98] sm:text-base"
          >
            농장 이야기 보기
          </Link>
          <Link
            href="/gifts"
            className="inline-flex h-12 items-center justify-center rounded-lg border border-white/25 bg-transparent px-7 text-sm font-semibold text-white/90 transition-all duration-200 hover:bg-white/10 active:scale-[0.98] sm:text-base"
          >
            선물 세트 보기
          </Link>
        </div>
      </div>
    </section>
  );
}
