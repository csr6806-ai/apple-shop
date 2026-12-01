"use client";

import Image from "next/image";

export default function Hero() {
  const scrollToProducts = () => {
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative flex min-h-[100svh] w-full items-end overflow-hidden sm:min-h-[92vh]">
      <Image
        src="https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=1920&q=80"
        alt="아침 이슬을 머금은 붉은 사과 과수원"
        fill
        priority
        className="object-cover object-center"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-20 pt-24 sm:px-6 sm:pb-24 sm:pt-28 safe-pb">
        <p className="animate-fade-up text-sm font-semibold tracking-[0.2em] text-white/80 sm:text-base">
          아침이슬 과수원
        </p>
        <h1 className="animate-fade-up-delay mt-3 max-w-3xl text-[1.75rem] font-bold leading-tight tracking-tight break-keep text-white sm:text-5xl sm:leading-[1.15]">
          아침 이슬을 머금은
          <br />
          산지 직송 꿀사과
        </h1>
        <p className="animate-fade-up-delay-2 mt-4 max-w-xl text-sm leading-relaxed text-white/85 sm:mt-5 sm:text-lg">
          청송 해발 400m 일교차가 빚어낸 아삭한 식감과 15Brix 이상의 고당도
          사과를 문 앞까지 보내드립니다.
        </p>
        <button
          type="button"
          onClick={scrollToProducts}
          className="animate-fade-up-delay-2 mt-7 inline-flex h-12 w-full max-w-xs items-center justify-center rounded-lg bg-deep-red px-7 text-sm font-semibold text-white shadow-lg shadow-black/20 transition-colors hover:bg-deep-red-dark sm:mt-8 sm:w-auto sm:text-base"
        >
          지금 사과 주문하기
        </button>
      </div>
    </section>
  );
}
