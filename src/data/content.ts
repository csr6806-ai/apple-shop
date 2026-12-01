export const seasonGuide = [
  {
    season: "봄",
    months: "3~5월",
    title: "꽃 피우고 열매 맺기",
    body: "가지치기 직후 꽃눈이 피고, 인공수분과 적과로 한 알의 품질을 지킵니다. 풀을 남겨 초생재배로 흙을 살립니다.",
    image:
      "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=80",
  },
  {
    season: "여름",
    months: "6~8월",
    title: "일교차와 함께 당도를 키우다",
    body: "고랭지 일교차가 당을 모으는 시기입니다. 병해충은 약제 최소화 원칙으로, 나무마다 상태를 살피며 관리합니다.",
    image:
      "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=900&q=80",
  },
  {
    season: "가을",
    months: "9~11월",
    title: "수확·선별·당일 발송",
    body: "비파괴 당도 선별로 15Brix 이상만 출고합니다. 오후 2시 이전 주문은 당일 수확·당일 포장해 출발합니다.",
    image:
      "https://images.unsplash.com/photo-1570913149827-d2ac84ab3f9a?auto=format&fit=crop&w=900&q=80",
  },
  {
    season: "겨울",
    months: "12~2월",
    title: "나무와 흙을 쉬게 하다",
    body: "전정과 토양 관리로 다음 해를 준비합니다. 저장 사과는 저온 창고에서 아삭함을 오래 유지합니다.",
    image:
      "https://images.unsplash.com/photo-1516466728257-cbbf0c703546?auto=format&fit=crop&w=900&q=80",
  },
] as const;

export const cultivationSteps = [
  {
    step: "01",
    title: "초생재배",
    body: "제초제 없이 풀과 함께 키워 토양 미생물과 뿌리 환경을 지킵니다.",
  },
  {
    step: "02",
    title: "수작업 적과",
    body: "한 가지에 열매를 남기지 않고 골라, 알마다 크기와 당도를 고르게 맞춥니다.",
  },
  {
    step: "03",
    title: "비파괴 당도 선별",
    body: "기계를 통과한 사과만 출고. 기준 미달은 가정용·가공용으로 돌립니다.",
  },
  {
    step: "04",
    title: "이중 완충 포장",
    body: "과실망·완충재·박스 보강으로 배송 충격을 줄이고 100% 파손 보상을 지킵니다.",
  },
] as const;

export const farmGallery = [
  {
    src: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=1000&q=80",
    alt: "빨간 사과가 열린 부부워커 사과 과수원",
    caption: "해발 400m 일교차가 만든 붉은 빛깔",
  },
  {
    src: "https://images.unsplash.com/photo-1579613832125-5d34a13ffe2a?auto=format&fit=crop&w=1000&q=80",
    alt: "바구니에 담긴 신선한 사과",
    caption: "수확 직후 선별대에서 한 알씩 검수",
  },
  {
    src: "https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?auto=format&fit=crop&w=1000&q=80",
    alt: "잘 익은 사과 클로즈업",
    caption: "아삭한 과육, 15Brix 이상만 출고",
  },
  {
    src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1000&q=80",
    alt: "청송 산지 풍경",
    caption: "청송 주왕산 자락의 맑은 공기",
  },
] as const;

export const journalEntries = [
  {
    id: "j1",
    date: "2026.11.20",
    title: "올해 첫 부사 본격 출하",
    summary:
      "당도 평균 16.2Brix. 색택이 고르고 과중이 좋아 선물세트 수요가 먼저 늘었습니다.",
    image:
      "https://images.unsplash.com/photo-1570913149827-d2ac84ab3f9a?auto=format&fit=crop&w=900&q=80",
    tags: ["수확", "부사", "출하"],
  },
  {
    id: "j2",
    date: "2026.10.05",
    title: "가을비 뒤 배수·통풍 점검",
    summary:
      "비 온 뒤 나무 밑 풀을 정리하고 물길을 틔웠습니다. 과실 표면 습기를 줄여 보관성을 높입니다.",
    image:
      "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=900&q=80",
    tags: ["관리", "초생재배"],
  },
  {
    id: "j3",
    date: "2026.08.18",
    title: "한여름 적과 마무리",
    summary:
      "부부 둘이서 나무마다 남길 열매를 골랐습니다. 욕심을 줄일수록 남는 알이 더 달아집니다.",
    image:
      "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=900&q=80",
    tags: ["적과", "여름"],
  },
  {
    id: "j4",
    date: "2026.04.12",
    title: "개화기, 벌을 맞이하다",
    summary:
      "꽃가루가 한창입니다. 인공수분과 함께 꿀벌 상자를 두어 착과율을 안정시켰습니다.",
    image:
      "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=80",
    tags: ["개화", "수분"],
  },
] as const;

export const giftGuides = [
  {
    id: "corp",
    title: "거래처·회사 선물",
    desc: "균일 대과 + 황금보자기. 명함·메시지 카드 동봉 가능.",
    recommendProductId: "gift-vip-5kg",
  },
  {
    id: "family",
    title: "부모님·가족 선물",
    desc: "드시기 좋은 중·대과 혼합. 포장 깔끔, 당도 안정.",
    recommendProductId: "premium-fuji-5kg",
  },
  {
    id: "share",
    title: "나눠 먹기·이웃 나눔",
    desc: "10kg 대과로 넉넉하게. 가성비와 신선도를 동시에.",
    recommendProductId: "large-honey-10kg",
  },
  {
    id: "daily",
    title: "집밥·아이 간식",
    desc: "가정용 흠집 사과. 맛은 같고 가격은 가볍게.",
    recommendProductId: "family-honey-5kg",
  },
] as const;
