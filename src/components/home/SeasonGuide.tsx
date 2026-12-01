"use client";

import Image from "next/image";
import { useState } from "react";
import { seasonGuide } from "@/data/content";

export default function SeasonGuide() {
  const [active, setActive] = useState<(typeof seasonGuide)[number]["season"]>(
    seasonGuide[2]?.season ?? "가을",
  );
  const current =
    seasonGuide.find((item) => item.season === active) ?? seasonGuide[0];

  return (
    <section className="border-y border-border bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold tracking-wide text-deep-red">
            사계절 농장
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            한 해가 사과 한 알이 되기까지
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            봄 꽃부터 겨울 전정까지, 부부워커 사과는 계절마다 손이 닿습니다. 계절을
            골라 자세히 보세요.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="계절">
          {seasonGuide.map((item) => {
            const selected = item.season === active;
            return (
              <button
                key={item.season}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActive(item.season)}
                className={`h-10 rounded-full px-4 text-sm font-semibold transition-all ${
                  selected
                    ? "bg-deep-red text-white shadow-sm"
                    : "border border-border bg-cream text-foreground hover:bg-warm-beige"
                }`}
              >
                {item.season}
                <span className="ml-1.5 text-[11px] font-medium opacity-80">
                  {item.months}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2 lg:items-center">
          <div className="relative aspect-[16/10] overflow-hidden border border-border bg-warm-beige">
            <Image
              key={current.season}
              src={current.image}
              alt={`${current.season} · ${current.title}`}
              fill
              className="object-cover animate-fade-up"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          <div className="animate-fade-up">
            <p className="text-xs font-semibold tracking-wide text-forest-green">
              {current.season} · {current.months}
            </p>
            <h3 className="mt-2 text-xl font-bold text-foreground sm:text-2xl">
              {current.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              {current.body}
            </p>
            <ul className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              {seasonGuide.map((item) => (
                <li key={item.season}>
                  <button
                    type="button"
                    onClick={() => setActive(item.season)}
                    className={`w-full rounded-lg border p-2 text-left transition-colors ${
                      item.season === active
                        ? "border-deep-red bg-deep-red/5"
                        : "border-border bg-white hover:bg-warm-beige/50"
                    }`}
                  >
                    <span className="block text-xs font-bold text-foreground">
                      {item.season}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-muted">
                      {item.title}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
