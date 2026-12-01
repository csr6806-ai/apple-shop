"use client";

import { useEffect, useRef, useState } from "react";
import { cultivationSteps } from "@/data/content";

export default function Cultivation() {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setVisible(true);
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className={`bg-warm-beige/50 py-16 sm:py-20 transition-all duration-700 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      }`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold tracking-wide text-forest-green">
            재배 원칙
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            네 가지로 지키는 품질
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            눈에 보이는 색택보다, 입에 닿는 당도와 식감을 먼저 생각합니다.
          </p>
        </div>

        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cultivationSteps.map((item, index) => (
            <li
              key={item.step}
              className={`border border-border bg-white p-5 transition-all duration-500 hover:shadow-md ${
                visible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-3"
              }`}
              style={{ transitionDelay: visible ? `${index * 90}ms` : "0ms" }}
            >
              <span className="text-xs font-bold tracking-wider text-deep-red">
                {item.step}
              </span>
              <h3 className="mt-2 text-lg font-bold text-foreground">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
