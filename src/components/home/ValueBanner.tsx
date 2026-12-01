import { Leaf, ShieldCheck, Truck } from "lucide-react";

const values = [
  {
    icon: Truck,
    title: "당일 수확 당일 발송",
    description: "주문 당일 따서 바로 포장해 가장 신선한 상태로 출발합니다.",
  },
  {
    icon: Leaf,
    title: "15Brix 이상 비파괴 당도 선별",
    description: "기계를 통한 비파괴 당도 측정으로 기준 이상의 사과만 엄선해 출고합니다.",
  },
  {
    icon: ShieldCheck,
    title: "100% 파손 보상제",
    description: "배송 중 파손 시 사진만 보내주시면 바로 보상해 드립니다.",
  },
];

export default function ValueBanner() {
  return (
    <section className="border-b border-border bg-white">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:gap-8 sm:px-6 sm:py-10 md:grid-cols-3 md:gap-6 md:py-12">
        {values.map((value) => (
          <div
            key={value.title}
            className="flex gap-3 sm:gap-4 md:flex-col md:items-center md:text-center"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-warm-beige text-forest-green sm:h-12 sm:w-12">
              <value.icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold break-keep text-foreground sm:text-lg">
                {value.title}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {value.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
