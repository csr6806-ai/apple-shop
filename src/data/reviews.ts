import type { Review } from "@/types";

/** DB에 후기가 없을 때 홈·상품상세에 노출하는 기본 후기 */
export const seedReviews: Review[] = [
  {
    id: "seed-review-1",
    author: "김*영",
    rating: 5,
    content:
      "부사가 정말 아삭하고 달콤해요. 아이들도 간식처럼 잘 먹어서 바로 재주문했습니다. 포장도 꼼꼼해서 하나도 안 상했어요.",
    productName: "[정품] 아삭한 부사 5kg",
    date: "2026.02.18",
  },
  {
    id: "seed-review-2",
    author: "박*수",
    rating: 5,
    content:
      "거래처 선물로 황금보자기 보냈는데 포장이 고급스럽고 사과도 커서 칭찬만 들었어요. 카드까지 넣어주셔서 꼼꼼했습니다.",
    productName: "[선물세트] 프리미엄 VIP 황금보자기 5kg",
    date: "2026.02.12",
  },
  {
    id: "seed-review-3",
    author: "이*진",
    rating: 5,
    content:
      "가정용이라 흠집이 조금 있지만 맛은 정품이랑 똑같아요. 주스·샐러드용으로 가성비 최고입니다. 당도도 기대 이상이었어요.",
    productName: "[가정용] 흠집 꿀사과 5kg",
    date: "2026.02.05",
  },
  {
    id: "seed-review-4",
    author: "최*희",
    rating: 4,
    content:
      "오후 주문인데 바로 다음날 발송 알림이 와서 깜짝 놀랐어요. 홍로 상큼한 맛이 좋아서 제철에 또 시킬게요.",
    productName: "[정품] 홍로 햇사과 5kg",
    date: "2026.01.28",
  },
];
