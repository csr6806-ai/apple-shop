"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BRAND } from "@/data/brand";

export default function FarmStory() {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setVisible(true);
      },
      { threshold: 0.18 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      id="farm"
      ref={ref}
      className={`scroll-mt-20 bg-cream py-16 sm:py-20 transition-all duration-700 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      }`}
    >
      <div
        id="story"
        className="mx-auto grid max-w-6xl scroll-mt-20 items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-14"
      >
        <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[5/4] lg:aspect-[4/5]">
          <Image
            src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1000&q=80"
            alt="부부워커 사과 과수원에서 나무를 살피는 풍경"
            fill
            className={`object-cover transition-transform duration-700 ${
              visible ? "scale-100" : "scale-105"
            } hover:scale-105`}
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>

        <div
          className={`transition-all delay-150 duration-700 ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
          }`}
        >
          <p className="text-sm font-semibold tracking-wide text-forest-green">
            농장 소개
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {BRAND.years}년, 부부가 한 알에
            <br />
            진심을 담아왔습니다
          </h2>
          <p className="mt-5 text-sm leading-7 text-muted sm:text-base">
            {BRAND.name}는 {BRAND.region} 고랭지에서 부부가 함께 가꾼 가족
            농장입니다. 큰 일교차가 사과의 당도를 끌어올리고, 맑은 공기와 깨끗한
            물이 과육의 아삭함을 만듭니다.
          </p>
          <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
            제초제를 쓰지 않는{" "}
            <strong className="font-semibold text-foreground">초생재배</strong>
            로 풀과 함께 키웁니다. 땅에 풀을 남겨 토양 미생물을 살리고, 화학 비료
            대신 자연 순환에 가까운 방식으로 나무를 돌봅니다.
          </p>
          <blockquote className="mt-8 border-l-2 border-deep-red pl-4 text-sm italic leading-relaxed text-foreground/80 sm:text-base">
            &ldquo;빨리 키우는 사과가 아니라, 제대로 익은 사과를 보냅니다.&rdquo;
            <footer className="mt-2 not-italic text-sm text-muted">
              — {BRAND.ceo}
            </footer>
          </blockquote>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/farm"
              className="inline-flex h-11 items-center rounded-lg bg-forest-green px-5 text-sm font-semibold text-white hover:bg-forest-green-light"
            >
              농장 자세히 보기
            </Link>
            <Link
              href="/journal"
              className="inline-flex h-11 items-center rounded-lg border border-border bg-white px-5 text-sm font-semibold text-foreground hover:bg-warm-beige"
            >
              재배일지 읽기
            </Link>
            <Link
              href="/story"
              className="inline-flex h-11 items-center rounded-lg border border-border bg-white px-5 text-sm font-semibold text-foreground hover:bg-warm-beige"
            >
              산지이야기
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
