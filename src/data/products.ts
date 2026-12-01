import type { Product } from "@/types";

export const products: Product[] = [
  {
    id: "family-honey-5kg",
    name: "[가정용] 흠집 꿀사과 5kg",
    category: "가정용",
    shortDescription: "맛은 같지만 외관에 미세한 흠집이 있는 가성비 상품",
    price: 29900,
    weight: "5kg",
    image:
      "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=800&q=80",
    badge: null,
    brix: "15Brix 이상",
    size: "중과 혼합 (약 18~22과)",
    storage: "냉장 보관 시 2~3주, 서늘한 그늘에서 1~2주 보관 가능",
    shipping: "수확 후 1~2일 내 발송 / 평균 2~3일 소요",
    detailDescription:
      "맛과 당도는 정품과 동일하지만, 수확·선별 과정에서 생긴 미세한 흠집이나 점박이가 있는 가정용 상품입니다. 직접 드실 때 가장 합리적인 선택입니다.",
  },
  {
    id: "premium-fuji-5kg",
    name: "[정품] 아삭한 부사 5kg",
    category: "정품",
    shortDescription: "14~16과 내외, 가장 인기 있는 베스트 상품",
    price: 42000,
    weight: "5kg",
    image:
      "https://images.unsplash.com/photo-1570913149827-d2ac84ab3f9a?auto=format&fit=crop&w=800&q=80",
    badge: "BEST",
    brix: "15~17Brix",
    size: "14~16과 내외",
    storage: "냉장 보관 권장, 개봉 후 빠르게 드시면 식감이 가장 좋습니다",
    shipping: "당일 수확·당일 발송 (오후 2시 이전 주문 기준)",
    detailDescription:
      "청송 해발 400m에서 자란 부사 사과입니다. 아삭한 식감과 진한 단맛이 특징이며, 매년 가장 많은 고객이 찾는 베스트셀러입니다.",
  },
  {
    id: "large-honey-10kg",
    name: "[정품] 대과 꿀사과 10kg",
    category: "정품",
    shortDescription: "24~28과 내외, 대가족용 추천",
    price: 79000,
    weight: "10kg",
    image:
      "https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?auto=format&fit=crop&w=800&q=80",
    badge: null,
    brix: "15Brix 이상",
    size: "대과 24~28과 내외",
    storage: "서늘하고 통풍이 잘 되는 곳에 보관 / 냉장 보관 시 더 오래 유지",
    shipping: "박스 포장 강화 / 평균 2~3일 내 도착",
    detailDescription:
      "큼직한 대과만 엄선한 10kg 구성입니다. 온 가족이 함께 드시거나 이웃·지인에게 나눠 드리기 좋은 실속 구성입니다.",
  },
  {
    id: "gift-vip-5kg",
    name: "[선물세트] 프리미엄 VIP 황금보자기 5kg",
    category: "선물세트",
    shortDescription: "12과 대과, 명절·감사 선물용 황금보자기 포장",
    price: 65000,
    weight: "5kg",
    image:
      "https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?auto=format&fit=crop&w=800&q=80",
    badge: "추천",
    brix: "16Brix 이상",
    size: "대과 12과 (균일 선별)",
    storage: "선물 개봉 후 서늘한 곳에 보관해 주세요",
    shipping: "선물 박스·황금보자기 포장 / 파손 방지 이중 포장",
    detailDescription:
      "크기와 색택을 엄선한 대과만 담아 황금보자기로 포장한 프리미엄 선물세트입니다. 명절, 감사 인사, 거래처 선물로 추천드립니다.",
  },
];

export function formatPrice(price: number): string {
  return price.toLocaleString("ko-KR") + "원";
}

export const FREE_SHIPPING_THRESHOLD = 50000;
export const SHIPPING_FEE = 3500;
