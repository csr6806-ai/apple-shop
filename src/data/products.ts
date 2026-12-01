import type { Product } from "@/types";

export const products: Product[] = [
  {
    id: "family-honey-5kg",
    name: "[가정용] 흠집 꿀사과 5kg",
    category: "가정용",
    shortDescription: "맛은 같고 외관만 살짝 흠집 있는 가성비 선택",
    price: 29900,
    weight: "5kg",
    image:
      "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=800&q=80",
    badge: null,
    brix: "15Brix 이상",
    size: "중과 혼합 (약 18~22과)",
    storage: "냉장 2~3주 / 서늘한 그늘 1~2주",
    shipping: "수확 후 1~2일 내 발송 · 평균 2~3일 도착",
    detailDescription:
      "부부워커 사과 가정용은 정품과 같은 나무에서 나와 당도와 식감은 동일합니다. 선별 과정에서 생긴 미세 흠집·점박이만 있어 직접 드실 때 가장 합리적입니다. 주스·샐러드용으로도 인기입니다.",
  },
  {
    id: "premium-fuji-5kg",
    name: "[정품] 아삭한 부사 5kg",
    category: "정품",
    shortDescription: "14~16과, 가장 많이 찾는 베스트",
    price: 42000,
    weight: "5kg",
    image:
      "https://images.unsplash.com/photo-1570913149827-d2ac84ab3f9a?auto=format&fit=crop&w=800&q=80",
    badge: "BEST",
    brix: "15~17Brix",
    size: "14~16과 내외",
    storage: "냉장 권장 · 개봉 후 빠르게 드시면 식감 최고",
    shipping: "오후 2시 이전 주문 시 당일 수확·당일 발송",
    detailDescription:
      "청송 해발 400m에서 부부가 함께 키운 부사입니다. 비파괴 당도 선별로 15Brix 이상만 담아, 아삭함과 진한 단맛을 안정적으로 보냅니다. 재구매율이 가장 높은 대표 상품입니다.",
  },
  {
    id: "large-honey-10kg",
    name: "[정품] 대과 꿀사과 10kg",
    category: "정품",
    shortDescription: "24~28과, 대가족·나눠먹기 추천",
    price: 79000,
    weight: "10kg",
    image:
      "https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?auto=format&fit=crop&w=800&q=80",
    badge: null,
    brix: "15Brix 이상",
    size: "대과 24~28과 내외",
    storage: "통풍 잘 되는 서늘한 곳 / 냉장 시 더 오래",
    shipping: "박스 보강 포장 · 평균 2~3일 내 도착",
    detailDescription:
      "큼직한 대과만 엄선한 10kg 구성입니다. 온 가족이 드시거나 이웃·지인에게 나눠 드리기 좋습니다. 중량 대비 단가가 좋아 정기 구매 고객이 많습니다.",
  },
  {
    id: "gift-vip-5kg",
    name: "[선물세트] 프리미엄 VIP 황금보자기 5kg",
    category: "선물세트",
    shortDescription: "12과 대과 · 황금보자기 고급 포장",
    price: 65000,
    weight: "5kg",
    image:
      "https://images.unsplash.com/photo-1579613832125-5d34a13ffe2a?auto=format&fit=crop&w=800&q=80",
    badge: "추천",
    brix: "16Brix 이상",
    size: "대과 12과 (균일 선별)",
    storage: "개봉 후 서늘한 곳에 보관",
    shipping: "선물박스·황금보자기 · 이중 완충 포장",
    detailDescription:
      "색택·크기·당도를 한 번 더 걸러 담은 프리미엄 선물세트입니다. 명절, 스승의 날, 거래처 인사에 맞춘 고급 포장으로 보내드립니다. 요청 시 간단한 메시지 카드도 동봉합니다.",
  },
  {
    id: "hongro-premium-5kg",
    name: "[정품] 홍로 햇사과 5kg",
    category: "정품",
    shortDescription: "이른 가을 제철 · 상큼 단맛",
    price: 39000,
    weight: "5kg",
    image:
      "https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?auto=format&fit=crop&w=800&q=80",
    badge: "추천",
    availability: "seasonal",
    brix: "14~16Brix",
    size: "중·대과 혼합 16~20과",
    storage: "비교적 빠르게 드시는 것을 권장 (1~2주)",
    shipping: "제철 한정 · 수확 즉시 발송",
    detailDescription:
      "가을 초입에만 맛볼 수 있는 홍로입니다. 부사보다 산미가 살짝 살아 있어 상큼하고, 간식·디저트용으로 인기입니다. 시즌 물량이 한정되니 서둘러 주세요.",
  },
  {
    id: "juice-set-3kg",
    name: "[가공용] 착즙·잼용 사과 3kg",
    category: "가정용",
    shortDescription: "착즙·베이킹용 실속 팩",
    price: 18900,
    weight: "3kg",
    image:
      "https://images.unsplash.com/photo-1508747703725-719777637510?auto=format&fit=crop&w=800&q=80",
    badge: null,
    availability: "low",
    brix: "14Brix 이상",
    size: "혼합과 (크기 비균일)",
    storage: "냉장 보관 후 빠른 시일 내 사용",
    shipping: "주문 후 1~2일 내 발송",
    detailDescription:
      "생과 출고 기준에는 못 미치지만 과육과 향은 충분한 가공용 사과입니다. 주스, 잼, 애플파이, 샐러드용으로 알차게 쓰세요. 맛 대비 가격이 가장 가벼운 구성입니다.",
  },
  {
    id: "gift-mini-3kg",
    name: "[선물세트] 미니 감사박스 3kg",
    category: "선물세트",
    shortDescription: "부담 없는 소량 선물 · 리본 포장",
    price: 35000,
    weight: "3kg",
    image:
      "https://images.unsplash.com/photo-1576179635662-9d1983e97e1e?auto=format&fit=crop&w=800&q=80",
    badge: null,
    brix: "15Brix 이상",
    size: "중과 8~10과",
    storage: "서늘한 곳 보관",
    shipping: "소형 선물박스 · 리본 포장",
    detailDescription:
      "가볍게 마음을 전하고 싶을 때 좋은 미니 선물세트입니다. 선생님 선물, 병문안, 집들이 답례로 많이 찾으십니다. 리본과 감사 카드 기본 포함입니다.",
  },
  {
    id: "premium-fuji-10kg",
    name: "[정품] 아삭한 부사 10kg",
    category: "정품",
    shortDescription: "베스트의 대용량 · 정기 구매 인기",
    price: 78000,
    weight: "10kg",
    image:
      "https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?auto=format&fit=crop&w=900&h=700&q=80",
    badge: "BEST",
    brix: "15~17Brix",
    size: "중·대과 약 28~32과",
    storage: "냉장 권장",
    shipping: "당일 수확 가능 시 우선 발송",
    detailDescription:
      "5kg 베스트를 두 배로 담은 구성입니다. 사무실 간식, 대가족, 지인 나눔에 적합하며 5kg×2보다 포장·배송이 효율적입니다.",
  },
];

export function formatPrice(price: number): string {
  return price.toLocaleString("ko-KR") + "원";
}

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export const FREE_SHIPPING_THRESHOLD = 50000;
export const SHIPPING_FEE = 3500;

export const PRODUCT_CATEGORIES = [
  "전체",
  "정품",
  "가정용",
  "선물세트",
] as const;

export const AVAILABILITY_LABEL: Record<
  NonNullable<Product["availability"]>,
  string
> = {
  in_stock: "바로배송",
  low: "재고 임박",
  seasonal: "제철 한정",
};

export function canAddToCart(product: Product): boolean {
  return product.availability !== "seasonal";
}
