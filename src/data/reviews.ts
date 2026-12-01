import type { Review } from "@/types";

export const initialReviews: Review[] = [
  {
    id: "r1",
    author: "김*영",
    rating: 5,
    content:
      "아이들이 너무 잘 먹어요. 아삭하고 단맛이 진해서 간식으로 매일 하나씩 달랍니다!",
    date: "2026.11.18",
    productName: "[정품] 아삭한 부사 5kg",
  },
  {
    id: "r2",
    author: "박*수",
    rating: 5,
    content:
      "선물용으로 보냈는데 포장이 고급스럽고 사과도 커서 칭찬받았습니다. 다음에도 여기로 시킬게요.",
    date: "2026.11.12",
    productName: "[선물세트] 프리미엄 VIP 황금보자기 5kg",
  },
  {
    id: "r3",
    author: "이*희",
    rating: 5,
    content:
      "가정용인데도 맛이 정말 좋습니다. 흠집이 거의 눈에 안 띄고 당도가 기대 이상이었어요.",
    date: "2026.11.05",
    productName: "[가정용] 흠집 꿀사과 5kg",
  },
  {
    id: "r4",
    author: "최*민",
    rating: 4,
    content:
      "대가족이라 10kg로 시켰는데 양도 충분하고 알이 굵어서 만족합니다. 배송도 빨랐어요.",
    date: "2026.10.28",
    productName: "[정품] 대과 꿀사과 10kg",
  },
];
