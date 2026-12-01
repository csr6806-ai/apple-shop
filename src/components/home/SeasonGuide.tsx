import Image from "next/image";
import { seasonGuide } from "@/data/content";

export default function SeasonGuide() {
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
            봄 꽃부터 겨울 전정까지, 부부워커 사과는 계절마다 손이 닿습니다.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {seasonGuide.map((item) => (
            <article key={item.season} className="group">
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src={item.image}
                  alt={`${item.season} · ${item.title}`}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 640px) 100vw, 25vw"
                />
              </div>
              <p className="mt-4 text-xs font-semibold tracking-wide text-forest-green">
                {item.season} · {item.months}
              </p>
              <h3 className="mt-1 text-base font-bold text-foreground">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
